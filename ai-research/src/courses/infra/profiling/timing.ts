/** Four ways to time one matrix multiply in PyTorch: one wrong, three right. */
export const TIMING = {
  code: `
import time
import torch

x = torch.randn(8192, 8192, device="cuda", dtype=torch.bfloat16)
for _ in range(3):
    y = x @ x  # warm up: the first calls pay one-time costs

t0 = time.perf_counter()
y = x @ x  # only queued: Python moves on at once
t1 = time.perf_counter()  # wrong: this measures the queueing

torch.cuda.synchronize()
t0 = time.perf_counter()
y = x @ x
torch.cuda.synchronize()  # wait until the GPU has finished
t1 = time.perf_counter()  # right: wall-clock time of the multiply

start = torch.cuda.Event(enable_timing=True)
end = torch.cuda.Event(enable_timing=True)
start.record()
y = x @ x
end.record()
torch.cuda.synchronize()
ms = start.elapsed_time(end)  # GPU time between the two events

from torch.profiler import profile, ProfilerActivity
with profile(activities=[ProfilerActivity.CPU, ProfilerActivity.CUDA]) as prof:
    y = x @ x
    torch.cuda.synchronize()
print(prof.key_averages().table(sort_by="cuda_time_total", row_limit=10))
prof.export_chrome_trace("trace.json")
`,
};
