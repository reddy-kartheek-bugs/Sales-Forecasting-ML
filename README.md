# Sales Forecasting Project

This project predicts sales revenue based on customer and order metrics. It consists of a data science pipeline for model training, a Flask backend API for serving the model, and a React frontend for the user-facing dashboard.

## Project Structure

- `notebook/`: Contains Jupyter notebooks for data preprocessing, visualization, and machine learning model training.
- `sales-dashboard/backend/`: A Flask-based REST API that serves the trained machine learning model.
- `sales-dashboard/frontend/`: A React-based web dashboard to input data and view predicted revenue.

## Setup Instructions

### 1. Data Science & Model Training (Optional)
If you want to re-train the model or explore the data:
1. Navigate to the `notebook/` directory.
2. Ensure you have Jupyter and required data science libraries (pandas, scikit-learn, matplotlib, seaborn, etc.) installed.
3. Run the notebooks sequentially:
   - `01_preprocessing.ipynb`
   - `02_visualisations.ipynb`
   - `03_model_training.ipynb`

### 2. Backend Setup
The backend serves the trained model via a Flask API.
1. Navigate to the backend directory:
   ```bash
   cd "sales-dashboard/backend"
   ```
2. Install the required dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the Flask server:
   ```bash
   python app.py
   ```
   The backend will start on `http://127.0.0.1:5000`.

### 3. Frontend Setup
The frontend is built with React and provides a visual dashboard to interact with the model.
1. Navigate to the frontend directory:
   ```bash
   cd "sales-dashboard/frontend"
   ```
2. Install Node.js dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm start
   ```
   The frontend will be accessible at `http://localhost:3000`.

## Pushing Code to Repository
To push this code to a custom remote repository, configure your Git remote:
```bash
git remote add origin <your-repository-url>
git branch -M main
git push -u origin main
```
