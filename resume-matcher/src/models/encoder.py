from sentence_transformers import SentenceTransformer

class Encoder:
    def __init__(self, model_name='all-MiniLM-L6-v2'):
        self.model = SentenceTransformer(model_name)

    def encode(self, texts):
        return self.model.encode(texts, convert_to_tensor=True)

    def similarity(self, text1, text2):
        embeddings = self.encode([text1, text2])
        cosine_similarity = (embeddings[0] @ embeddings[1].T).item()
        return cosine_similarity