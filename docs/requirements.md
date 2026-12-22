# Requirements

## Super Ports: Ping & Monitoring

- [ ] **Make polling interval configurable:** Support a slower default or env/UI-configurable interval (e.g., `5m` instead of `30s`) while keeping manual Ping actions instant.
- [ ] **Plan private-target pings for cloud hosting:** If the API moves off the local machine, add a local worker/agent (or split public vs. private targets) so `localhost` and private network URLs remain reachable.

## API & MCP (Cloud Run)

- [ ] **Verify Google Sign-In / IAM in front of public apps:** Once deployed to Cloud Run, restrict web app access to the owner account and confirm `MCP_API_TOKEN` is set in the runtime environment.
