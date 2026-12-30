/** Runs as it is with PyTorch 2.16. */
export const LOOP = {
  code: `
import torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset

device = "cuda" if torch.cuda.is_available() else "cpu"

x = torch.linspace(-3, 3, 256).unsqueeze(1)
y = torch.sin(1.5 * x) + 0.1 * torch.randn_like(x)
order = torch.randperm(256)
train, val = order[:200], order[200:]
batches = DataLoader(TensorDataset(x[train], y[train]),
                     batch_size=16, shuffle=True)

class Net(nn.Module):
    def __init__(self):
        super().__init__()
        self.hidden = nn.Linear(1, 64)
        self.drop = nn.Dropout(0.1)
        self.out = nn.Linear(64, 1)

    def forward(self, x):
        h = torch.tanh(self.hidden(x))
        return self.out(self.drop(h))

model = Net().to(device)
loss_fn = nn.MSELoss()
optimizer = torch.optim.SGD(model.parameters(), lr=0.05)

for epoch in range(50):
    model.train()
    for xb, yb in batches:
        xb, yb = xb.to(device), yb.to(device)
        optimizer.zero_grad()
        loss = loss_fn(model(xb), yb)
        loss.backward()
        optimizer.step()

    model.eval()
    with torch.no_grad():
        val_loss = loss_fn(model(x[val].to(device)), y[val].to(device))
    print(epoch, val_loss.item())
`,
} as const;
