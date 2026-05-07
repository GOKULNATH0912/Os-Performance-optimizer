import pandas as pd
import joblib
from sklearn.tree import DecisionTreeClassifier
from backend.database import get_db_connection

connection = get_db_connection()

query = "SELECT cpu_usage,memory_usage,process_count FROM system_metrics"

data = pd.read_sql(query, connection)

connection.close()

data["label"] = (data["cpu_usage"] > 80).astype(int)

X = data[["cpu_usage","memory_usage","process_count"]]

y = data["label"]

model = DecisionTreeClassifier()

model.fit(X, y)

joblib.dump(model, "models/system_load_model.pkl")

print("Model trained successfully")