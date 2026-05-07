import joblib

model = joblib.load("models/system_load_model.pkl")

def predict_load(cpu, memory, process):

    prediction = model.predict([[cpu, memory, process]])

    if prediction[0] == 1:
        return "High Load"

    else:
        return "Normal"