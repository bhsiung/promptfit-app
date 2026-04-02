#!/usr/bin/env python3

import os
import requests
import json
import time

# Read .env
api_token = None
with open('.env', 'r') as f:
    for line in f:
        if line.startswith('REPLICATE_API_TOKEN='):
            api_token = line.split('=')[1].strip()
            break

if not api_token:
    print("Error: REPLICATE_API_TOKEN not found")
    exit(1)

print("✅ API Token loaded\n")

master_avatar = """A man with B+ body shape (realistic, not overly muscular, everyday fit) 
wearing a dark charcoal t-shirt and dark shorts, barefoot, standing in a 
warm home gym with cream/beige walls, hardwood floor, and soft natural 
daylight streaming from a tall window on the left. Wooden shelving with 
dumbbells, kettlebells, water bottle, and small plants in soft-focus 
background. Gray yoga mat on floor. Editorial fitness photography style, 
warm cinematic tones, soft natural light, 16:9 landscape format, photorealistic."""

prompt = f"""{master_avatar}

SCENE 1 (0-30s): Speaking directly to camera with growing frustrated expression. Describing YouTube workout problem - random videos, no real progress, no goals. Hands gesture with exasperation.

SCENE 2 (30-60s): Leaning forward, more engaged but frustrated. ChatGPT is smart but terrible execution - screenshotting, manual timers, spreadsheet feeling. Thoughtful gestures.

SCENE 3 (60-90s): Calm and confident. Standing grounded, resolved. Speaking with conviction about PromptFit. Natural, at ease. Soft warm light.

One continuous 90-second video. Same person. Smooth transitions. Consistent lighting."""

headers = {
    "Authorization": f"Token {api_token}",
    "Content-Type": "application/json"
}

# Try with model URI instead of version
payload = {
    "model": "google/veo",
    "input": {
        "prompt": prompt,
        "duration": 90
    }
}

print("🎬 Calling Replicate Veo API...")
response = requests.post(
    "https://api.replicate.com/v1/predictions",
    headers=headers,
    json=payload
)

print(f"Status: {response.status_code}")

if response.status_code not in [201, 200]:
    print("Response:")
    print(response.text)
    exit(1)

result = response.json()
prediction_id = result.get("id")
print(f"✅ Prediction: {prediction_id}\n")

# Poll
print("⏳ Generating... (check back in 10-15 min)")
for i in range(180):
    resp = requests.get(
        f"https://api.replicate.com/v1/predictions/{prediction_id}",
        headers=headers
    ).json()
    
    status = resp.get("status")
    print(f"[{(i+1)*5}s] {status}", end="\r")
    
    if status == "succeeded":
        print(f"\n✅ DONE!")
        output = resp.get("output", [])
        if output:
            video_url = output[0] if isinstance(output, list) else output
            print(f"Video: {video_url}")
            os.makedirs(".video-output", exist_ok=True)
            video = requests.get(video_url).content
            with open(".video-output/promptfit_commercial_90s.mp4", "wb") as f:
                f.write(video)
            print("✅ Saved to .video-output/promptfit_commercial_90s.mp4")
        exit(0)
    elif status == "failed":
        print(f"\n❌ Failed")
        print(json.dumps(resp, indent=2))
        exit(1)
    
    time.sleep(5)

