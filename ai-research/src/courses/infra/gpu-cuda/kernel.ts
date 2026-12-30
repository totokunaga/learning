/** The whole vector-add program in CUDA C++. The comment stands for the lines that allocate and copy the arrays. */
export const VECTOR_ADD = {
  code: `
__global__ void add(const float* a, const float* b, float* c, int n) {
  int i = blockIdx.x * blockDim.x + threadIdx.x;
  if (i < n) c[i] = a[i] + b[i];
}

int main() {
  int n = 1000000;
  // cudaMalloc gives a, b, c room on the GPU. cudaMemcpy fills a, b.
  int threads = 256;
  int blocks = (n + threads - 1) / threads;
  add<<<blocks, threads>>>(a, b, c, n);
  cudaDeviceSynchronize();
}
`,
};
