# PromptFit — Perplexity Integration

Two ways to run PromptFit on Perplexity, depending on the use case.

---

## Path 1: Perplexity Spaces (end-user facing)

The closest equivalent to a ChatGPT GPT. Users interact with PromptFit inside a Perplexity Space on perplexity.ai and receive playable workout links.

### Requirements

- Perplexity Pro, Max, or Enterprise account (for custom MCP connectors)

### Setup

1. **Create a Space** on perplexity.ai
2. **Paste `system-prompt.md`** into the Space's "Instructions" field
3. **Upload `exercise-reference.md`** (from `gpt-integration/`) as a file in the Space — this gives the model the approved exercise ID list
4. **Add a custom MCP remote connector** (Settings → Connectors → Add Custom):
   - **MCP Server URL:** The URL of a deployed MCP server that wraps the PromptFit API (see below)
   - **Transport:** Streamable HTTP
   - **Auth:** None (the PromptFit API is public) or API Key if you add one

### MCP Server

Perplexity Spaces use the Model Context Protocol (MCP) for external tool calls — not OpenAPI like ChatGPT. You need a thin MCP server that exposes two tools (`createWorkoutPlan`, `submitFeedback`) and proxies requests to the existing REST API.

**What it does:**
- Receives MCP `tools/call` requests from Perplexity
- For `createWorkoutPlan`: POSTs the workout JSON to `https://promptfit.coach/api/get-plan-id`, returns `{ id, play_url }`
- For `submitFeedback`: POSTs to `https://promptfit.coach/api/feedback`, returns `{ success, issueUrl }`

**Deployment options:**
- Cloudflare Worker (recommended — same infra as the main app)
- Any Node.js/Python server that speaks MCP Streamable HTTP

**TODO:** Build and deploy the MCP server. The REST API endpoints are already platform-agnostic, so the MCP server is just a protocol adapter (~100 lines of code).

---

## Path 2: Perplexity Agent API (developer integration)

Build your own PromptFit chatbot using Perplexity's Agent API as the AI backend. You control the UI and orchestration; Perplexity provides search-augmented reasoning + function calling.

### How it works

1. Your app sends a request to the Perplexity Agent API with:
   - The system prompt (from `system-prompt.md`)
   - Custom function definitions (from `agent-api-tools.json`)
   - The user's message
2. Perplexity's model reasons and returns a `function_call` when it wants to create a workout
3. Your app executes the function (POST to `https://promptfit.coach/api/get-plan-id`)
4. Your app returns the result as a `function_call_output`
5. The model uses the result to generate the final response with the play link

### Example (Python)

```python
import json
import requests
from perplexity import Perplexity

client = Perplexity(api_key="pplx-...")

# Load tool definitions
with open("agent-api-tools.json") as f:
    tools = json.load(f)["tools"]

# Load system prompt
with open("system-prompt.md") as f:
    system_prompt = f.read()

# Initial request
response = client.responses.create(
    model="sonar-pro",
    tools=tools,
    input=[
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": "Make me a 20-minute leg workout"}
    ]
)

# Handle function calls
for item in response.output:
    if item.type == "function_call":
        args = json.loads(item.arguments)

        if item.name == "createWorkoutPlan":
            result = requests.post(
                "https://promptfit.coach/api/get-plan-id",
                json=args
            ).json()
        elif item.name == "submitFeedback":
            result = requests.post(
                "https://promptfit.coach/api/feedback",
                json=args
            ).json()

        # Return result to model for final response
        next_response = client.responses.create(
            model="sonar-pro",
            tools=tools,
            input=[
                *[i.model_dump() for i in response.output],
                {
                    "type": "function_call_output",
                    "call_id": item.call_id,
                    "output": json.dumps(result)
                }
            ]
        )
        print(next_response.output_text)
```

---

## Shared resources

| File | Purpose | Shared with GPT? |
|------|---------|-------------------|
| `system-prompt.md` | Perplexity-adapted system prompt | Forked from `gpt-integration/system-prompt.md` |
| `agent-api-tools.json` | Function definitions for Agent API | Perplexity-specific format |
| `../gpt-integration/exercise-reference.md` | Approved exercise IDs (99 exercises) | Same file — shared across platforms |

### Differences from the GPT integration

| Aspect | ChatGPT GPT | Perplexity |
|--------|-------------|------------|
| Tool mechanism | OpenAPI Actions (`openapi-action.yaml`) | MCP connector (Spaces) or function calling (Agent API) |
| Tool execution | ChatGPT calls REST API directly | Spaces: MCP server proxies to REST API. Agent API: your code calls REST API. |
| System prompt delivery | GPT Builder UI | Spaces: Instructions field. Agent API: system message in request. |
| Exercise reference | Uploaded file in GPT | Uploaded file in Space, or included in system prompt for Agent API |
| Time awareness | ChatGPT injects local time | Not guaranteed — prompt handles gracefully |
| Feedback source | `"gpt"` | `"perplexity"` |
| Web search | Via Bing plugin | Native (Perplexity's core strength) |

---

## API compatibility

The PromptFit REST API is platform-agnostic. Both platforms POST the same JSON schema to the same endpoints:

- `POST /api/get-plan-id` — create workout, get play link
- `GET /api/get-plan/:id` — fetch stored workout
- `POST /api/feedback` — submit feedback

Content-addressed storage (SHA-256 → Base62) means identical workouts from any platform produce the same plan ID and URL.
