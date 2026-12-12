#!/bin/bash
# Firecracker MicroVM Startup Script
set -euo pipefail
KERNEL_PATH="/opt/firecracker/vmlinux-6.1.102"
ROOTFS_PATH="/opt/firecracker/ubuntu-22.04.ext4"
SCRATCH_PATH="/opt/firecracker/scratch.ext4"
FIRECRACKER_BIN="/usr/local/bin/firecracker"
API_SOCKET="/tmp/firecracker-$1.sock"
LOG_FILE="/tmp/firecracker-$1.log"
METRICS_SOCKET="/tmp/firecracker-$1-metrics.sock"
VSOCK_PATH="/tmp/firecracker-$1-vsock.sock"
TAP_DEVICE="fc-tap-$1"
GUEST_CID=$((3 + $1))
cleanup() { echo "Cleaning up VM $1..."; pkill -f "firecracker.*$1" 2>/dev/null || true; ip link delete "$TAP_DEVICE" 2>/dev/null || true; rm -f "$API_SOCKET" "$METRICS_SOCKET" "$VSOCK_PATH" 2>/dev/null || true; }
trap 'cleanup $1' EXIT INT TERM
ip tuntap add dev "$TAP_DEVICE" mode tap user "$(whoami)"
ip addr add 172.16.$(($1 / 256)).$(($1 % 256))/30 dev "$TAP_DEVICE"
ip link set dev "$TAP_DEVICE" up
if [ ! -f "$SCRATCH_PATH" ]; then truncate -s 1G "$SCRATCH_PATH"; mkfs.ext4 "$SCRATCH_PATH"; fi
"$FIRECRACKER_BIN" --api-sock "$API_SOCKET" --log-path "$LOG_FILE" --level Info --config-file /dev/stdin <<EOF
{
  "boot-source": { "kernel_image_path": "$KERNEL_PATH", "boot_args": "console=ttyS0 reboot=k panic=1 pci=off nomodules ro" },
  "drives": [ { "drive_id": "rootfs", "path_on_host": "$ROOTFS_PATH", "is_root_device": true, "is_read_only": false, "rate_limiter": { "bandwidth": { "size": 10000000, "one_time_burst": 10000000 }, "ops": { "size": 1000, "one_time_burst": 1000 } } }, { "drive_id": "scratch", "path_on_host": "$SCRATCH_PATH", "is_root_device": false, "is_read_only": false, "rate_limiter": { "bandwidth": { "size": 5000000, "one_time_burst": 5000000 }, "ops": { "size": 500, "one_time_burst": 500 } } } ],
  "machine-config": { "vcpu_count": 1, "mem_size_mib": 128, "smt": false },
  "network-interfaces": [ { "iface_id": "eth0", "host_dev_name": "$TAP_DEVICE", "guest_mac": "02:FC:00:00:00:$(printf '%02x' $1)" } ],
  "vsock": { "vsock_id": "vsock0", "guest_cid": $GUEST_CID, "uds_path": "$VSOCK_PATH" },
  "logger": { "log_path": "$LOG_FILE", "level": "Info", "show_level": true, "show_log_origin": true },
  "metrics": { "metrics_path": "$METRICS_SOCKET" }
}
EOF
sleep 2
if [ $# -gt 1 ]; then shift; exec python3 -c "import socket, json, sys; sock = socket.socket(socket.AF_VSOCK, socket.SOCK_STREAM); sock.connect(($GUEST_CID, 5000)); sock.send(json.dumps({'cmd': ' '.join(sys.argv[1:])}).encode()); result = sock.recv(65536); print(result.decode()); sock.close()" "$@"; fi