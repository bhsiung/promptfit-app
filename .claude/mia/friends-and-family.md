# Friends & Family Soft Launch Kit

## UTM Links

### 主連結（Landing page）
```
https://promptfit.coach?utm_source=friends&utm_medium=direct&utm_campaign=soft_launch
```

### Sample workout 直連（跳過 landing page，直接練）
```
https://promptfit.coach/play?id=SAMPLE_ID&utm_source=friends&utm_medium=direct&utm_campaign=soft_launch
```
> Note: SAMPLE_ID 需要先 POST /api/get-plan-id 產一次

### Exercise library
```
https://promptfit.coach/library?utm_source=friends&utm_medium=direct&utm_campaign=soft_launch
```

---

## 邀請訊息（中文，LINE / iMessage / IG DM 用）

### 版本 A：簡短版（推薦）
```
欸我最近做了一個免費健身 app 想請你幫忙試試看 🙏

不用下載、不用註冊，打開網頁就能直接練
有動作示範 + 計時器 + 語音提示

👉 https://promptfit.coach?utm_source=friends&utm_medium=direct&utm_campaign=soft_launch

試完跟我說：
1. 你有成功開始練嗎？
2. 哪裡覺得卡卡的？
3. 會想再用嗎？

隨便講就好，負面的更有用！
```

### 版本 B：給比較會運動的朋友
```
幫我測一個東西 — 我做了一個網頁版的健身 app

不用下載不用帳號，打開就有動作示範 + 計時 + 語音
目前有快 100 個動作，還能用 ChatGPT 自動生成課表

先試這個 15 分鐘的：
👉 [15min bodyweight link]

或直接逛動作庫：
👉 https://promptfit.coach/library?utm_source=friends&utm_medium=direct&utm_campaign=soft_launch

跟我說好不好用 🙏
```

### 版本 C：英文版（for international friends）
```
Hey! I built a free workout app and would love your feedback 🙏

No download, no account — just open the link and start working out.
Animated exercise demos + timer + voice cues.

👉 https://promptfit.coach?utm_source=friends&utm_medium=direct&utm_campaign=soft_launch

After trying it, let me know:
1. Were you able to start a workout?
2. Anything confusing or annoying?
3. Would you use it again?

Honest feedback > polite feedback!
```

---

## Feedback 問題（5 個核心問題）

用在追問 or Google Form 裡：

1. **第一印象** — 你打開網站的時候，5 秒內知道這是做什麼的嗎？
2. **開始練習** — 你有成功開始一個 workout 嗎？如果沒有，卡在哪一步？
3. **練習體驗** — 動作示範清楚嗎？計時器好用嗎？語音有幫助還是煩？
4. **再次使用** — 你會想再用嗎？為什麼 / 為什麼不？
5. **推薦意願** — 你會傳給朋友嗎？如果不會，缺什麼你才會？

---

## 建議新增的 Preset Workouts

目前只有 1 個 sample（30-min KB+DB 下肢），需要更多選擇：

### Workout 1: Quick Bodyweight (15 min, no equipment)
**Target:** 沒器材的朋友、初學者、想快速動一動的人
```
Title: "15-Min Bodyweight Burn"
Description: "No equipment needed. Just you and 15 minutes."

Steps:
1. High Knees — 45s × 1 (warmup) → rest 10s
2. Bodyweight Squat — 40s × 2, rest 20s between sets → rest 30s
3. Push-Up — 30s × 2, rest 20s between sets → rest 30s
4. Reverse Lunge — 40s × 2, rest 20s between sets → rest 30s
5. Plank — 30s × 2, rest 15s between sets → rest 20s
6. Mountain Climber — 30s × 3, rest 15s between sets → rest 0s
```

### Workout 2: Core & Conditioning (20 min, no equipment)
**Target:** 想練核心的人、中等強度
```
Title: "20-Min Core Blaster"
Description: "All core, all fire. Bodyweight only."

Steps:
1. High Knees — 60s × 1 → rest 10s
2. Dead Bug — 40s × 2, rest 15s → rest 30s
3. Bicycle Crunch — 30s × 3, rest 15s → rest 30s
4. Side Plank — 30s × 2, rest 15s → rest 30s  (unilateral: auto L/R)
5. Flutter Kick — 30s × 3, rest 15s → rest 20s
6. Bird Dog — 40s × 2, rest 15s → rest 20s  (unilateral: auto L/R)
7. Hollow Hold — 20s × 3, rest 15s → rest 0s
```

### Workout 3: Upper Body Dumbbell (25 min)
**Target:** 有啞鈴的朋友、想練上半身
```
Title: "25-Min Dumbbell Upper Body"
Description: "Push, pull, and press. Grab your dumbbells."

Steps:
1. Push-Up — 45s × 1 (warmup) → rest 10s
2. Dumbbell Row — 40s × 3, rest 30s → rest 60s  (unilateral: auto L/R)
3. DB Floor Press — 40s × 3, rest 30s → rest 60s
4. Lateral Raise — 30s × 3, rest 20s → rest 45s
5. Bicep Curl — 30s × 3, rest 20s → rest 45s
6. Overhead Tricep Extension — 30s × 3, rest 20s → rest 0s
```

---

## Implementation Plan

1. Add 3 new preset workouts to `samplePlan.ts` (or new file `presetWorkouts.ts`)
2. Update SampleWorkoutSection or create a new "Workout Picker" section on landing page
3. Each preset gets its own UTM-tagged share link
4. Track each with `cta_preset_workout_click` event + workout title
