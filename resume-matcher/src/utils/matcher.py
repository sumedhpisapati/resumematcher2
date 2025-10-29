from models.encoder import Encoder

def match_resume_to_job(resume_text, job_description_text):
    encoder = Encoder()
    
    # Encode the resume and job description
    resume_embedding = encoder.encode(resume_text)
    job_description_embedding = encoder.encode(job_description_text)
    
    # Calculate similarity score
    similarity_score = calculate_similarity(resume_embedding, job_description_embedding)
    
    return similarity_score

def calculate_similarity(embedding1, embedding2):
    # Compute cosine similarity between two embeddings
    from sklearn.metrics.pairwise import cosine_similarity
    return cosine_similarity([embedding1], [embedding2])[0][0]