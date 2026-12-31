"""
api/serializers.py
==================

A serializer describes what data an endpoint accepts and checks it.

accounts/serializers.py uses a ModelSerializer, because sign-up data is saved
as a User row in the database. The prediction endpoint saves nothing, so a
plain Serializer with hand-written fields is enough here.

Used by: api/views.py -> StockPredictionAPIView
    serializer = StockPredictionSerializer(data=request.data)
    serializer.is_valid()                    # True/False; fills .errors
    serializer.validated_data['ticker']      # the cleaned value
"""
from rest_framework import serializers


class StockPredictionSerializer(serializers.Serializer):
    # Required by default: a missing or empty "ticker" makes is_valid() False
    # and serializer.errors == {"ticker": ["This field is required."]}.
    # max_length=20 rejects very long input.
    #
    # The ticker becomes part of a file name in the view (GOOG_plot.png), so
    # it is safer to allow only letters, digits, "." and "-", e.g.:
    #     ticker = serializers.RegexField(r'^[A-Za-z0-9.\-]{1,20}$')
    ticker = serializers.CharField(max_length=20)
