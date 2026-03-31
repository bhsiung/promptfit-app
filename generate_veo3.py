#!/usr/bin/env python3

import os
import requests
import json
import time

# Read .env directly
api_token = None
with open('.env', 'r') as f:
    for line in f:
        if line.startswith('REPLICATE_API_TOKEN='):
            api_token = line.split('=')[1].strip()
            break

if not api_token:
    print("Error: REPLICATE_API_TOKEN not found in .env")
    exit(1)

print("✅ API Token loaded")

# Master prompt
master_avatar = """A man with B+ body shape (realistic, not overly muscular, everyday fit) 
wearing a dark charcoal t-shirt and dark shorts, barefoot, standing in a 
warm home gym with cream/beige walls, hardwood floor, and soft natural 
daylight streaming from a tall window on the left. Wooden shelving with 
dumbbells, kettlebells, water bottle, and small plants in soft-focus 
background. Gray yoga mat on floor. Editorial fitness photography style, 
warm cinematic tones, soft natural light, 16:9 landscape format, photorealistic."""

prompt = f"""{master_avatar}

SCENE PROGRESSION (0-90s, one continuous video):

0-30s: Speaking directly to camera with growing frustrated expression. Describing YouTube workout problem - random videos, no progress, no goals. Hands gesture with slight exasperation. Authentic frustration.

30-60s: Leaning forward, more engaged but visibly frustrated. Explaining ChatGPT contrast - intelligent but bad execution (screenshotting, manual timers, spreadsheet chaos). Thoughtful gestures, tension between appreciation and annoyance.

60-90s: Shifts to calm and confident. Standing grounded, resolved. Speaking with quiet conviction about PromptFit vision. Natural, authentic, at ease. Soft warm light, editorial style.

One continuous 90-second take. Same person throughout. Smooth natural transitions. Consistent warm lighting."""

headers = {
    "Authorization": f"Token {api_token}",
    "Content-Type": "application/json"
}

payload = {
    "version": "ed0a9ba81acd7b7b1cb01ff60b8ef06783eeaf9d4a7986f1f1db7c11e6de7872",
    "input": {
        "prompt": prompt,
        "duration": 90
    }
}

print("\n🎬 Calling Replicate Veo 3 API...")
response = requests.post(
    "https://api.replicate.com/v1/predictions",
    headers=headers,
    json=payload
)

print(f"Response status: {response.status_code}")

if response.status_code != 201:
    print("❌ Error response:")
    print(response.text)
    exit(1)

result = response.json()
prediction_id = result.get("id")
print(f"✅ Prediction created: {prediction_id}")

# Poll for completion
print("\n⏳ Waiting for generation (this may take 5-15 minutes)...")
max_polls = 180  # 15 minutes
poll_interval = 5

for i in range(max_polls):
    status_response = requests.get(
        f"https://api.replicate.com/v1/predictions/{prediction_id}",
        headers=headers
    )
    
    status_data = status_response.json()
    status = status_data.get("status")
    
    elapsed = (i + 1) * poll_interval
    print(f"[{elapsed}s] Status: {status}", end="\r")
    
    if status == "succeeded":
        print(f"\n✅ DONE!")
        output = status_data.get("output")
        if output and len(output) > 0:
            video_url = output[0]
            print(f"\n🎥 Video URL: {video_url}")
            
            # Download video
            print("📥 Downloading video...")
            os.makedirs(".video-output", exist_ok=True)
            video_response = requests.get(video_url)
            
            with open(".video-output/promptfit_commercial_90s.mp4", "wb") as f:
                f.write(video_response.content)
            
            print("✅ Video saved to: .video-output/promptfit_commercial_90s.mp4")
        exit(0)
    
    elif status == "failed":
        print(f"\n❌ Generation failed")
        print(json.dumps(status_data, indent=2))
        exit(1)
    
    time.sleep(poll_interval)

print(f"\n⏱️ Still processing... Check back with ID: {prediction_id}")

