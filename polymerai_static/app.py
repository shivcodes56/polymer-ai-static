from flask import Flask, render_template
import pandas as pd

app = Flask(__name__)
df=pd.read_csv("RL_Polymer_Composite_Dataset.csv")

@app.route("/")
def home(): 
    print(df.head())
    return render_template("index.html")

if __name__ == "__main__":
    app.run(debug=True)