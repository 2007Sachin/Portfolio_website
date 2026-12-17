# Local Qwen model server

The sample uses a loopback-only OpenAI-compatible endpoint. It does not require an account or transmit data to a hosted AI API. Use a machine you control, with n8n in the same network namespace. Do not expose the adapter to the public internet.

- Model: [Qwen2.5-0.5B-Instruct GGUF](https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF), Q4_K_M.
- Runtime: Node.js and node-llama-cpp.
- Server endpoint: `http://127.0.0.1:18151/v1/chat/completions`.
- The workflow uses three fictional call scenarios only. The previous intent experiment showed why a valid JSON object wasn't enough to trust a model with payment actions.

The first run downloads model weights separately. They are not bundled with the workflow. Keep the endpoint private and review the model provider and retention setup before processing real data.


## Setup commands

Save [local-brain-server.mjs](local-brain-server.mjs) to an empty folder. Run these commands in that folder:

```sh
npm install node-llama-cpp@3.14.5
curl --fail --location 'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf?download=true' -o qwen.gguf
printf '%s  qwen.gguf\n' 74a4da8c9fdbcd15bd1f6d01d621410d31c6fc00986f5eb687824e7b93d7a9db | sha256sum -c -
node local-brain-server.mjs
```

In another terminal, `curl --fail http://127.0.0.1:18151/health` should return the model name. This adapter is CPU-only and intentionally does not implement streaming, external authentication, or production hardening.
