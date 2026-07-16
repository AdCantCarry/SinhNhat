from PIL import Image, ExifTags
import os
import glob

def fix_image_orientation(image_path):
    try:
        with Image.open(image_path) as img:
            if hasattr(img, '_getexif'):
                exif = img._getexif()
                if exif is not None:
                    # Find the orientation tag
                    orientation_tag = None
                    for tag, value in ExifTags.TAGS.items():
                        if value == 'Orientation':
                            orientation_tag = tag
                            break
                    
                    if orientation_tag in exif:
                        orientation = exif[orientation_tag]
                        
                        if orientation == 3:
                            img = img.rotate(180, expand=True)
                        elif orientation == 6:
                            img = img.rotate(270, expand=True)
                        elif orientation == 8:
                            img = img.rotate(90, expand=True)
                            
                        # Save the image, discarding EXIF so it's always right side up in browsers/WebGL
                        img.save(image_path)
                        print(f"Fixed {image_path}")
                        return
            print(f"No rotation needed for {image_path}")
    except Exception as e:
        print(f"Error processing {image_path}: {e}")

if __name__ == "__main__":
    image_dir = r"d:\CODE\Du_an\SinhNhat\images"
    for img_path in glob.glob(os.path.join(image_dir, "*.jpg")):
        fix_image_orientation(img_path)
