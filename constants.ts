import { ModuleId, ModuleData } from './types';

export const MODULES: ModuleData[] = [
  { id: ModuleId.INTRO, title: 'Transformer 架构概览', description: '宏观视角：从输入到输出的完整流程' },
  { id: ModuleId.EMBEDDING, title: '输入嵌入 (Embeddings)', description: '语义空间：将单词转化为数学向量' },
  { id: ModuleId.POS_ENCODING, title: '位置编码 (Positional Encoding)', description: '注入顺序：正弦与余弦的巧妙应用' },
  { id: ModuleId.ATTENTION, title: '自注意力机制 (Self-Attention)', description: '核心引擎：模拟人类的“聚焦”能力' },
  { id: ModuleId.ADD_NORM, title: '残差与归一化 (Add & Norm)', description: '训练基石：解决梯度消失与分布偏移' },
  { id: ModuleId.FEED_FORWARD, title: '前馈神经网络 (Feed Forward)', description: '知识处理：每个位置的独立思考' },
];

export const ATTENTION_CODE = `
def scaled_dot_product_attention(Q, K, V):
    """
    Q: Query (查询) - 我在找什么?
    K: Key (键) - 我有什么特征?
    V: Value (值) - 我具体的含义是什么?
    """
    
    # 1. 计算注意力分数 (Similarity)
    # Q 与 K 的点积表示向量间的相似度
    # 形状: (seq_len, seq_len)
    matmul_qk = matmul(Q, K.T)
    
    # 2. 缩放 (Scaling)
    # 除以 sqrt(d_k) 是为了防止点积结果过大
    # 导致 Softmax 进入梯度极小的饱和区
    d_k = Q.shape[-1]
    scaled_attention = matmul_qk / sqrt(d_k)
    
    # 3. 概率分布 (Probability)
    # Softmax 将分数转化为概率 (和为1)
    # 决定了我们对每个单词的"关注程度"
    attention_weights = softmax(scaled_attention)
    
    # 4. 信息聚合 (Aggregation)
    # 根据关注度，加权混合 Value 向量
    # 得到包含上下文信息的最终表示
    output = matmul(attention_weights, V)
    
    return output, attention_weights
`;

// Using String.raw allows us to write single backslashes safely
export const ATTENTION_STEPS = [
  {
    title: "步骤 1: 准备输入 (Inputs)",
    description: "Transformer 不直接处理单词，而是处理代表单词含义的向量（Embeddings）。在这个演示中，我们有 3 个单词（The, cat, sits），每个单词由一个 4 维向量表示。这些向量是通过 Embedding 层查找得到的。",
    latex: String.raw`X = \begin{pmatrix} x_1 \\ x_2 \\ x_3 \end{pmatrix} \in \mathbb{R}^{3 \times 4}`
  },
  {
    title: "步骤 2: 线性投影 (Projection)",
    description: String.raw`这是注意力机制最天才的地方。我们将输入向量 X 分别乘以三个独立的权重矩阵 $W^Q, W^K, W^V$，从而将同一个输入映射到三个不同的空间：

**Query (查询)**: 代表当前单词去“查询”其他单词的意图。
**Key (键)**: 代表当前单词作为被查询对象时的“标签”特征。
**Value (值)**: 代表当前单词实际承载的内容信息。

这就像图书馆检索：Query 是你的搜索词，Key 是书的分类标签，Value 是书的内容。`,
    latex: String.raw`Q = XW^Q, \quad K = XW^K, \quad V = XW^V`
  },
  {
    title: "步骤 3: 计算相关性 (Scores)",
    description: "我们计算 Query 和 Key 的点积（Dot Product）。在几何上，点积反映了两个向量的相似程度。\n\n例如，如果 'cat' 的 Query 向量与 'sits' 的 Key 向量方向一致，点积就会很大。这意味着在理解 'cat' 时，应该重点关注 'sits'。\n得到的矩阵显示了句子中每两个单词之间的相关性分数。",
    latex: String.raw`\text{Scores} = Q \cdot K^T`
  },
  {
    title: "步骤 4: 缩放与归一化 (Softmax)",
    description: String.raw`首先，我们将分数除以 $\sqrt{d_k}$。这是因为当维度很高时，点积结果会变得非常大，导致 Softmax 函数的梯度接近于 0（梯度消失），难以训练。

然后，应用 Softmax 函数。它将分数转换为概率分布：所有分数变为正数，且每一行的和为 1。这个结果就是**注意力权重 (Attention Weights)**，代表了模型对不同单词的“关注度”。`,
    latex: String.raw`A = \text{softmax}\left(\frac{Q K^T}{\sqrt{d_k}}\right)`
  },
  {
    title: "步骤 5: 加权求和 (Output)",
    description: "最后一步是信息的融合。我们将**注意力权重 (A)** 乘以 **值矩阵 (V)**。\n\n这实际上是一个加权求和过程：对于每个单词，我们根据它对其他单词的关注度，提取并融合其他单词的 Value 信息。比如 'cat' 的新表示可能包含了 70% 的 'cat' (自己)，20% 的 'sits' (动作)，和 10% 的 'The'。这样，每个单词的表示都融入了上下文信息。",
    latex: String.raw`Z = A \cdot V`
  }
];