"""
api/utils.py
============

Helpers shared by the views of the `api` app.

save_plot() is called once per chart in StockPredictionAPIView (api/views.py),
so the save-close-build-address steps are written only once.
"""
import os
from django.conf import settings
import matplotlib.pyplot as plt


def save_plot(plot_img_path):
    """Save the current matplotlib figure into MEDIA_ROOT and return its URL.

    plot_img_path: file name only, e.g. "GOOG_plot.png"
    returns:       the address React can load, e.g. "/media/GOOG_plot.png"
    """
    # Full path on disk, e.g. C:/.../backend/drf/media/GOOG_plot.png
    # NOTE: fails if the media folder does not exist (it is git-ignored).
    # os.makedirs(settings.MEDIA_ROOT, exist_ok=True) here would fix that.
    image_path = os.path.join(settings.MEDIA_ROOT, plot_img_path)

    # Write the figure that plt.figure()/plt.plot() built in the view.
    plt.savefig(image_path)

    # Free the figure's memory. Without close(), every request leaves a
    # figure behind and the server slowly uses more and more memory.
    plt.close()

    # MEDIA_URL ("/media/") + file name. drf/urls.py serves this address.
    image_url = settings.MEDIA_URL + plot_img_path
    return image_url
