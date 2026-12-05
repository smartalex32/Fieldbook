## Run the examples

From the Fieldbook root, use Node 24+ and Python 3. Run each command offline with the repository fixtures.

```sh
node src/courses/generative-ai-agentic-systems/examples/assistant.js
python3 src/courses/generative-ai-agentic-systems/examples/mcp.py
```

The JavaScript example answers the conceptual query with a fictional, versioned record. Change the input to `CAL-17` for the deterministic lookup path, then try an unknown query and inspect the abstention. The Python example prints one permitted tool result and one denial. It illustrates the MCP message exchange with a fake tool and in-memory state. Production clients also need a transport, session and identity handling, validation and error handling.

### Runtime adapter exercise

Set `BENCH_ROUTE=local` and `BENCH_MODEL` to an installed model in an approved Ollama instance on the loopback address. The local example expects the Ollama chat response shape. For a deliberately public synthetic experiment, set `BENCH_ROUTE=hosted`, `BENCH_DATA_SCOPE=synthetic-public` and `BENCH_MODEL` to the model ID approved for the hosted chat API. Inject `OPENAI_API_KEY` through your existing secret mechanism. The fixture path needs no model or credentials. These runtime examples send the fictional record only.

Both adapters normalise text and usage and apply the same exact-quote check locally. A model may emit invalid JSON or produce a paraphrase. The example abstains in either case. Compare this narrow contract with a system that must support paraphrased claims and source spans. Keep trusted routing and data classification in application policy in a deployment. Clarify timeout and failure handling at the application boundary before adding retries.
