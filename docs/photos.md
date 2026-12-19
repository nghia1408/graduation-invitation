# Approved graduation photographs

The owner approved these 12 photographs from the supplied Drive folder. Originals remain in `.qa/photo-selection/originals/` for local reference and are not uploaded by the deployment. The website uses the WebP files in `public/images/khanh-ngan/`.

| Original | Website use |
| --- | --- |
| IMGL5978.JPG | Cover |
| IMGL6050.JPG | Landscape below the invitation |
| IMGL6069.JPG | Large portrait in the memories section |
| IMGL6855.JPG | Closing / Thank you |
| IMGL6017.JPG | Gallery, film strip, album |
| IMGL6059.JPG | Album and social sharing image |
| IMGL6175.JPG | Gallery and album |
| IMGL6257.JPG | Gallery, film strip, album |
| IMGL6449.JPG | Gallery, film strip, album |
| IMGL6558.JPG | Gallery, film strip, album |
| IMGL5787.JPG | Film strip and album |
| IMGL6830.JPG | Gallery, film strip, album |

All 12 appear in the album. Portrait frames use the original 2:3 composition; landscape frames use 3:2. `object-fit: contain` preserves the full photograph, including faces and graduation caps. The invitation's landscape begins below the invitation card, so the card does not obscure the cap. Closing text sits over the lower part of the dress, away from the face.

Images were EXIF-oriented, resized without cropping to a maximum dimension of 1600 px, and encoded as WebP at quality 85. Faces, backgrounds and colors were not retouched. Total website photo size is 1,214,480 bytes, versus 86,561,474 bytes for the originals. Each photo includes dimensions to reserve layout space and meaningful Vietnamese alternative text.

`isDemo` is false. Deploy with `npm run deploy`; no database migration is required.
