# save this as app.py
from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import joblib

app = Flask(__name__)
CORS(app)

# Load your trained model and scaler
model  = joblib.load('model.pkl')
scaler = joblib.load('scaler.pkl')

@app.route('/predict', methods=['POST'])
def predict():
    data = request.json

    features = [[
        data['total_orders'],
        data['total_items'],
        data['avg_unit_price'],
        data['unique_products'],
        data['avg_order_value'],
        data['days_active'],
        data['orders_per_day'],
        data['items_per_order']
    ]]

    scaled    = scaler.transform(features)
    log_pred  = model.predict(scaled)[0]
    revenue   = float(np.expm1(log_pred))

    return jsonify({'predicted_revenue': round(revenue, 2)})

if __name__ == '__main__':
    app.run(debug=True)