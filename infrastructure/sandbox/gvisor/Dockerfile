# gVisor Sandbox Dockerfile
# Provides strong isolation for code execution

FROM gcr.io/distroless/base-debian12 AS base

# Install gVisor (runsc)
FROM golang:1.22 AS builder
RUN go install github.com/google/gvisor/runsc@latest

# Final image
FROM gcr.io/distroless/cc-debian12

# Copy gVisor runtime
COPY --from=builder /go/bin/runsc /usr/local/bin/runsc

# Create non-root user
USER 1000:1000

# Set working directory
WORKDIR /workspace

# Default entrypoint
ENTRYPOINT [\"/usr/local/bin/runsc\"]