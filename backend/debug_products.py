import urllib.request
import json

try:
    with urllib.request.urlopen('http://127.0.0.1:8000/products/') as f:
        print(f"Status: {f.getcode()}")
        data = json.load(f)
        print("Success! First 2 items:")
        print(json.dumps(data[:2], indent=2))
except Exception as e:
    print(e)
    if hasattr(e, 'read'):
        print(e.read().decode('utf-8'))
