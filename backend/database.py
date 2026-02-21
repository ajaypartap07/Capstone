from datetime import datetime
import pytz
from bson.objectid import ObjectId

def insert_record(db, original_image_url, annotated_image_url, detections, current_time, image_width, image_height, crusher_type):
    """
    Inserts image metadata into the database.

    Args:
        db: The MongoDB database object.
        original_image_url: URL of the original image in S3.
        annotated_image_url: URL of the annotated image in S3.
        detections: A list of detected objects with bounding boxes.
        current_time: The timestamp of when the classification occurred.
        image_width: Width of the original image.
        image_height: Height of the original image.
        crusher_type: The selected crusher type by the user.

    Returns:
        The ID of the newly created record.
    """
    try:
        print(f'Putting time: {current_time}')
        record = {
            "original_image": original_image_url,
            "result_image": annotated_image_url,
            "detections": detections,
            "timestamp": current_time.isoformat(),
            "image_width": image_width,
            "image_height": image_height,
            "crusher_type": crusher_type
        }
        record_id = db["rock_collection"].insert_one(record).inserted_id
        print("The record", record_id, "was saved in the database")
        return str(record_id)
    except Exception as e:
        print(f"Error inserting data into database: {e}")
        raise

def delete_record(db, record_id):
    '''
    Delete the object from the database

    Args:
        db: The mongoDB database object    
    '''
    try:
        object_id = ObjectId(record_id)  # Convert to ObjectId
        result = db['rock_collection'].delete_one({'_id': object_id})  # Attempt deletion

        if result.deleted_count > 0:
            print(f'Object {record_id} was deleted from the database')
            return True
        else:
            print(f'No object found with ID {record_id}')
            return False
    except Exception as e:
        print(f'Error deleting object {record_id} from the database: {e}')
        return False

def fetch_sidebar(db):
    """
    Fetches all objects from the database.

    Args:
        db: The MongoDB database object.

    Returns:
        A list of all objects in the database with minimal details.
    """
    try:
        objects = list(db["rock_collection"].find({}, {'result_image': 1, 'timestamp': 1}))
        # Convert ObjectId to string for better readability
        for obj in objects:
            obj["_id"] = str(obj["_id"])

        return objects
    except Exception as e:
        print(f"Error fetching objects from database: {e}")
        raise

def fetch_images_of_record(db, record_id):
    """
    Fetches images of the object.

    Args:
        db: The MongoDB database object.
        record_id: The record id of the mongoDB record

    Returns:
        A list of all objects in the database.
    """
    try:
        object_id = ObjectId(record_id)
        images = db['rock_collection'].find_one({'_id': object_id}, {'original_image': 1, 'result_image': 1})

        return images
    except Exception as e:
        print(f'was not able to fetch the images from the database: {e}')

from bson.objectid import ObjectId

def fetch_record(db, record_id):
    """
    Fetch a record by its ID from the MongoDB database.

    Args:
        db: The MongoDB database object.
        record_id: The ID of the record to fetch (string).

    Returns:
        The record as a dictionary, including image dimensions, or None if not found.
    """
    try:
        # Convert the string ID to an ObjectId
        object_id = ObjectId(record_id)

        # Fetch the record from the collection
        record = db["rock_collection"].find_one({"_id": object_id})

        # Return the record or None if not found
        if record:
            # Convert ObjectId to string for easier handling
            record["_id"] = str(record["_id"])

            # Ensure image dimensions are included in the response
            record["image_width"] = record.get("image_width", None)
            record["image_height"] = record.get("image_height", None)

        return record

    except Exception as e:
        print(f"Error fetching record: {e}")
        return None