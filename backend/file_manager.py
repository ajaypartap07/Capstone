import boto3
from botocore.exceptions import NoCredentialsError, PartialCredentialsError
from datetime import datetime
import pytz
import boto3
from botocore.exceptions import NoCredentialsError, PartialCredentialsError
from urllib.parse import urlparse

# AWS S3 Configuration
S3_BUCKET = "rock-capstone"
S3_REGION = "us-east-1"  # e.g., 'us-west-1'  # The file you want to upload
OBJECT_NAME = "uploads/example.txt"  # The path in the bucket where the file will be uploaded

def upload_file_to_s3(file_content, bucket_name, object_name):
    """
    Uploads a file to an S3 bucket from file content (binary data).

    Args:
        file_content: The file content to upload (binary data).
        bucket_name: The name of the S3 bucket.
        object_name: The S3 object name (e.g., path in the bucket).

    Returns:
        The URL of the uploaded file.
    """
    s3_client = boto3.client('s3')

    try:
        # Upload the file content to S3
        s3_client.put_object(Bucket=bucket_name, Key=object_name, Body=file_content, ContentType="image/jpeg")
        file_url = f"https://{bucket_name}.s3.{S3_REGION}.amazonaws.com/{object_name}"
        print(f"File successfully uploaded to {file_url}")
        return file_url
    except NoCredentialsError:
        print("AWS credentials not found. Please configure your credentials.")
        raise
    except PartialCredentialsError:
        print("Incomplete AWS credentials configuration.")
        raise
    except Exception as e:
        print(f"An error occurred: {e}")
        raise

def delete_file_from_s3(bucket_name, object_url):
    """
    Deletes a file from an S3 bucket.

    Args:
        bucket_name: The name of the S3 bucket.
        object_url: The full URL of the object in the bucket.

    Returns:
        True if the file was deleted successfully, False otherwise.
    """
    s3_client = boto3.client('s3')
    
    try:
        # Parse the object key from the URL
        parsed_url = urlparse(object_url)
        object_key = parsed_url.path.lstrip('/')  # Extract the key (remove leading slash)

        # Delete the object from S3
        s3_client.delete_object(Bucket=bucket_name, Key=object_key)
        print(f"The file '{object_key}' was successfully deleted from bucket '{bucket_name}'.")
        return True
    except s3_client.exceptions.NoSuchKey:
        print(f"The file '{object_key}' does not exist in the bucket '{bucket_name}'.")
        return False
    except NoCredentialsError:
        print("AWS credentials not found. Please configure your credentials.")
        return False
    except PartialCredentialsError:
        print("Incomplete AWS credentials configuration.")
        return False
    except Exception as e:
        print(f"An error occurred while deleting the file: {e}")
        return False


def generate_unique_filename(base_name, current_time):
    """
    Generate a unique filename using a timestamp.

    Args:
        base_name: The base name of the file.

    Returns:
        A unique filename.
    """
    timestamp = current_time.strftime("%Y%m%d%H%M%S")
    return f"{timestamp}_{base_name}"