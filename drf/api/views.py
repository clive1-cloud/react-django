"""
api/views.py
============

Views of the `api` app. The login/registration views live in
accounts/views.py; this file holds the stock prediction feature.

StockPredictionAPIView  ->  POST /api/v1/predict/   body: {"ticker": "GOOG"}

    Step 1  validate the body with StockPredictionSerializer (api/serializers.py)
    Step 2  download 10 years of daily prices from Yahoo Finance (yfinance)
    Step 3  chart 1: closing price                 -> media/GOOG_plot.png
    Step 4  chart 2: price + 100-day moving average -> media/GOOG_100_dma.png
    Step 5  chart 3: price + 100 and 200-day MA     -> media/GOOG_200_dma.png
    Step 6  split the prices 70 % / 30 % and scale them to 0..1
    Step 7  load the trained LSTM (resources/stock_prediction_model.keras)
    Step 8  build windows of 100 days from the test data and predict
    Step 9  scale the predictions back to prices; chart 4: actual vs predicted
    Step 10 score the model: MSE, RMSE, R²
    Step 11 reply with the four image addresses and the three scores

Every chart is saved by utils.save_plot(), which returns its address
(e.g. "/media/GOOG_plot.png"). drf/urls.py serves MEDIA_ROOT under MEDIA_URL
while DEBUG is on, so React shows the image with
<img src="http://127.0.0.1:8000/media/GOOG_plot.png">.

The steps mirror drf/stock_prediction-portal.ipynb, where the model was
trained. Keep the two in step: the model only gives good answers when the
data is prepared exactly as it was in training (100-day windows, 0..1 scale).

Called from: frontend-react/src/components/Dashboard/Dashboard.jsx (handleSubmit)

Packages needed in .venv (only numpy is pinned in requirements.txt so far):
    pip install yfinance matplotlib pandas scikit-learn tensorflow

Pattern to copy for any new endpoint:  serializer -> view -> URL
    serializers.py : describe and validate the input
    views.py       : class XxxAPIView(APIView) with a post()/get() method
    urls.py        : path('xxx/', XxxAPIView.as_view())
"""
from django.shortcuts import render          # not used (DRF returns JSON, not templates)
from rest_framework.views import APIView     # base class: one method per HTTP verb
from .serializers import StockPredictionSerializer
from rest_framework import status            # named HTTP codes, e.g. status.HTTP_404_NOT_FOUND
from rest_framework.response import Response # turns a dict into a JSON reply
import yfinance as yf                        # downloads prices from Yahoo Finance
import matplotlib.pyplot as plt              # draws the charts
import numpy as np                           # arrays for the model input; sqrt for RMSE
from datetime import datetime
import os                                    # not used here any more (see utils.py)
from django.conf import settings             # BASE_DIR, MEDIA_ROOT, MEDIA_URL
from .utils import save_plot                 # savefig + close + return the /media/ address
import pandas as pd                          # DataFrame for the train/test split
from sklearn.preprocessing import MinMaxScaler                # scales prices to 0..1
from keras.models import load_model                           # opens the .keras file
from sklearn.metrics import mean_squared_error, r2_score      # model scores



class StockPredictionAPIView(APIView):
    # No permission_classes here, so DRF's default (AllowAny) applies and the
    # endpoint works even without a token. To allow logged-in users only, add:
    #     from rest_framework.permissions import IsAuthenticated
    #     permission_classes = [IsAuthenticated]
    # axioInstance.js already sends the token, so React needs no change.

    def post(self, request):
        # --- Step 1. Validate the input -----------------------------------
        # request.data is the JSON body React sent: {"ticker": "GOOG"}.
        serializer = StockPredictionSerializer(data=request.data)

        # is_valid() runs the rules in the serializer (here: ticker is a
        # string of at most 20 characters).
        # NOTE: there is no `else` branch. When the data is invalid, post()
        # returns None and DRF raises a 500 error. Add at the end of post():
        #     return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        if serializer.is_valid():
            # validated_data holds the cleaned values; never use request.data
            # directly after validation.
            ticker = serializer.validated_data['ticker']

            # --- Step 2. Fetch data from yfinance -------------------------
            # Same date range as the notebook: from today 10 years ago until
            # today.
            # NOTE: on 29 February, datetime(now.year-10, 2, 29) fails when
            # that year was not a leap year. now - timedelta(days=3650) is safe.
            now = datetime.now()
            start = datetime(now.year-10, now.month, now.day)
            end = now
            # Returns a pandas DataFrame: one row per trading day, with
            # Open/High/Low/Close/Volume columns and the date as the index.
            df = yf.download(ticker, start, end)
            # NOTE: this print fills the runserver terminal; remove it later.
            print(df)

            # An unknown ticker (e.g. "XYZ123") gives an empty DataFrame.
            # Send a 404 with an "error" key: Dashboard.jsx reads
            # error.response.data.error and shows it in red.
            if df.empty:
                return Response(
                    {"error": "No data found for the given ticker."},
                    status=status.HTTP_404_NOT_FOUND,
                )

            # Move the date from the index into a normal "Date" column, so
            # the index becomes 0, 1, 2 ... (= the "Days" on the x axis).
            df = df.reset_index()

            # --- Step 3. Chart 1: closing price ---------------------------
            # 'AGG' is a backend that draws to files only, without opening a
            # window. A web server has no screen, and the default GUI backend
            # crashes when it is used outside the main thread.
            plt.switch_backend('AGG')
            plt.figure(figsize=(12, 5))           # width x height in inches
            plt.plot(df.Close, label='Closing Price')
            plt.title(f'closing price of{ticker}')  # NOTE: missing space: 'of {ticker}'
            plt.xlabel('Days')
            plt.ylabel(' price')
            plt.legend()

            # File name, e.g. "GOOG_plot.png". Asking for the same ticker
            # again overwrites the previous image.
            plot_img_path = f'{ticker}_plot.png'
            # save_plot() writes <BASE_DIR>/media/GOOG_plot.png, closes the
            # figure and returns "/media/GOOG_plot.png".
            # NOTE: the media folder is in .gitignore, so a fresh clone does
            # not have it and savefig() fails. Create it (mkdir drf/media) or
            # add os.makedirs(settings.MEDIA_ROOT, exist_ok=True) in save_plot().
            plot_img = save_plot(plot_img_path)

            # --- Step 4. Chart 2: 100-day moving average ------------------
            # rolling(100).mean() = for each day, the average of the last 100
            # closing prices. The first 99 values are NaN (not enough days
            # yet), so the green line starts a little to the right.
            ma100 = df.Close.rolling(100).mean()
            plt.switch_backend('AGG')
            plt.figure(figsize=(12, 5))
            plt.plot(df.Close, label='Closing Price')
            plt.plot(ma100, 'g', label='100 DMA  ')     # 'g' = green line
            plt.title(f'100 days moving average of  {ticker}')
            plt.xlabel('Days')
            plt.ylabel(' price')
            plt.legend()
            plot_img_path = f'{ticker}_100_dma.png'
            plot_100_dma  = save_plot(plot_img_path)

            # --- Step 5. Chart 3: 100-day and 200-day moving averages -----
            # When the 100-day line crosses above the 200-day line, the trend
            # is often read as rising (and falling when it crosses below).
            ma200 = df.Close.rolling(200).mean()
            plt.switch_backend('AGG')
            plt.figure(figsize=(12, 5))
            plt.plot(df.Close, label='Closing Price')
            plt.plot(ma100,'r', label='100 DMA ')        # red
            plt.plot(ma200, 'b', label='100 DMA  ')      # blue. NOTE: label should be '200 DMA'
            plt.title(f'200 days moving average of {ticker}')
            plt.xlabel('Days')
            plt.ylabel('price')
            plt.legend()
            plot_img_path = f'{ticker}_200_dma.png'
            plot_200_dma  = save_plot(plot_img_path)

            # --- Step 6. Split into training and testing data -------------
            # First 70 % of the days = training part, last 30 % = testing part.
            # The model was already trained in the notebook; here the training
            # part is only needed for its last 100 days (Step 8).
            data_training = pd.DataFrame(df.Close[0:int(len(df)*0.7)])
            data_testing = pd.DataFrame(df.Close[int(len(df)*0.7): int(len(df))])

            # The LSTM was trained on prices squeezed into the range 0..1, so
            # it must get its input in the same range.
            scaler = MinMaxScaler(feature_range=(0,1))

            # --- Step 7. Load the trained model ---------------------------
            # BASE_DIR is backend/drf, so the model is in backend/resources/.
            # NOTE: loading a model is slow (about a second). Loading it once
            # at the top of this file, outside the class, makes every request
            # faster.
            model = load_model(settings.BASE_DIR.parent / 'resources' / 'stock_prediction_model.keras')

            # --- Step 8. Prepare the test data and predict ----------------
            # To predict the first test day, the model needs the 100 days
            # before it, which are the last 100 days of the training part.
            past_100_days = data_training.tail(100)
            final_df = pd.concat([past_100_days, data_testing], ignore_index=True)
            # fit_transform() learns the min and max of these prices and
            # scales them to 0..1. The same scaler later undoes the scaling.
            input_data = scaler.fit_transform(final_df)

            # Sliding window: x = 100 days in a row, y = the day after them.
            #   x_test[0] = days 0..99    y_test[0] = day 100
            #   x_test[1] = days 1..100   y_test[1] = day 101   ...
            x_test = []
            y_test = []

            for i in range(100, input_data.shape[0]):
                x_test.append(input_data[i-100: i])
                y_test.append(input_data[i,0])
            # Keras needs numpy arrays: x_test has shape (windows, 100, 1).
            x_test, y_test = np.array(x_test), np.array(y_test)

            # One predicted (scaled) price per window.
            y_predicted = model.predict(x_test)

            # --- Step 9. Back to real prices, chart 4 ---------------------
            # inverse_transform() turns 0..1 values back into dollars.
            # reshape(-1, 1) makes a single column (what the scaler expects);
            # flatten() turns it back into a plain list of numbers.
            y_predicted = scaler.inverse_transform(y_predicted.reshape(-1, 1)).flatten()
            y_test = scaler.inverse_transform(y_test.reshape(-1, 1)).flatten()

            plt.switch_backend('AGG')
            plt.figure(figsize=(12, 5))
            plt.plot(y_test, 'b',label='Original Price')       # blue = real
            plt.plot(y_predicted, 'g', label='predicted Price') # green = model
            # NOTE: the title is copied from chart 3; it should say e.g.
            # f'Final prediction for {ticker}'.
            plt.title(f'200 days moving average of {ticker}')
            plt.xlabel('Days')
            plt.ylabel('price')
            plt.legend()
            # NOTE (bug): this is the same file name as chart 3, so this chart
            # overwrites GOOG_200_dma.png and the Dashboard shows the
            # prediction twice. Use e.g. f'{ticker}_final_prediction.png'.
            plot_img_path = f'{ticker}_200_dma.png'
            plot_prediction  = save_plot(plot_img_path)


            # --- Step 10. Score the model ---------------------------------
            # MSE: the average of (real - predicted)², in dollars². Lower is
            # better; 0 would be perfect.
            mse = mean_squared_error(y_test, y_predicted)

            # RMSE: the square root of MSE, back in dollars. "On average the
            # prediction is about RMSE dollars off."
            rmse = np.sqrt(mse)

            # R²: how much of the price movement the model explains.
            # 1.0 = perfect, 0 = no better than always guessing the average.
            r2 = r2_score(y_test, y_predicted)


            # --- Step 11. Reply -------------------------------------------
            # Default status is 200 OK. axios puts this dict in response.data.
            # The plot_* values are addresses like "/media/GOOG_plot.png";
            # Dashboard.jsx puts VITE_BACKEND_ROOT in front of them.
            return Response({'status': 'success', 'plot_img': plot_img,
                             'plot_100_dma':plot_100_dma, 'plot_200_dma':plot_200_dma,
                             'plot_prediction': plot_prediction,
                             'mse':mse,
                             'rmse':rmse,
                             'r2':r2})
