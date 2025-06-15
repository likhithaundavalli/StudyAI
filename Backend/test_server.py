from flask import Flask
app = Flask(__name__)

@app.route('/')
def home():
    return 'StudyAI Test Server Working!'

@app.route('/health')
def health():
    return {'status': 'ok'}

if __name__ == '__main__':
    print('Starting test server on port 5001...')
    app.run(host='127.0.0.1', port=5001, debug=True)
