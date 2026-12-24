import { lesson, m } from './lesson.js';
import { source as s } from './sources.js';

export const learnedVision = [
  lesson({
    id: 'cnn-classification', title: 'CNNs and image classification',
    intuition: 'A camera frame may contain vegetation without saying where it is. Follow how a classifier combines local image evidence to produce one label for the frame.',
    summary: 'Trace an image tensor through a convolutional classifier and distinguish image labels from locations.',
    prerequisites: ['spatial-kernels', 'color-and-channels'],
    concepts: [
      ['Learn local filters from examples', 'A convolutional neural network (CNN) learns shared filters across the image. These layers are called convolutions, although most software computes correlation. Each filter produces its own grid of responses, called an output channel.\n\nAn **activation** follows each layer. A common one, ReLU, replaces negative responses by zero. Without such a step, a stack of layers could do no more than a single one.\n\nThe **receptive field** of a value is the part of the picture that can affect it. It grows with each layer. It grows faster with **pooling**, which summarises small groups of values, and with a larger **stride**, the step between filter positions.'],
      ['Turn features into an image label', 'A classifier combines the responses from the whole picture and gives each class a score called a **logit**. When only one class can be right, **softmax** turns the logits into shares that add up to one.\n\nDuring training, a loss tells the network how wrong it is. **Cross-entropy** is a common loss. It is large when the correct class gets a small share.\n\nA share of 0.9 does not guarantee that the answer is right 90% of the time, especially with a new camera or site.'],
      ['Read tensor shapes and preprocess consistently', 'A **tensor** is an array with any number of axes. A common PyTorch layout is [batch, channels, height, width]. Convert OpenCV’s BGR to RGB when the model expects RGB, then apply the model’s resize and normalisation. The class numbers must have the same meaning as in training.\n\n A class score indicates the type of image without locating the supporting pixels.'],
    ],
    figureAfter: 'Learn local filters from examples',
    conceptFigures: { 'Learn local filters from examples': 'receptive-field', 'Turn features into an image label': 'logits-to-probabilities', 'Read tensor shapes and preprocess consistently': 'tensor-shape' },
    example: ['Check a reference network shape', m`This model consumes one-channel 16 × 16 crops, leaves width and height intact through its first layer, then produces two logits per image.

~~~python
import torch
from torch import nn

model = nn.Sequential(
    nn.Conv2d(1, 4, kernel_size=3, padding=1),
    nn.ReLU(), nn.AdaptiveAvgPool2d(1), nn.Flatten(),
    nn.Linear(4, 2),
)
batch = torch.zeros(2, 1, 16, 16)
targets = torch.tensor([0, 1])
logits = model(batch)
assert logits.shape == (2, 2)
loss = nn.CrossEntropyLoss()(logits, targets)
loss.backward()
~~~

The example verifies shape and gradients on a placeholder batch. An evaluated model needs real labels and independent examples.`],
    practice: ['For a stride-one 3 × 3 operation on an 8 × 8 input with no padding, what width and height remain?', 'There are 8 − 3 + 1 = 6 valid placements along each axis, giving 6 × 6. The number of learned filters determines output channels.'],
    check: ['Which output would a basic two-class image classifier provide for one image?', ['One logit per pixel per class', 'One bounding box for each detected object', 'Two image-level logits'], 2, 'A classifier gives scores for the image as a whole. Dense labels and boxes need different outputs.'],
    lab: 'small-network',
    labPrompt: 'Move the upright bar from side to side and check that the label stays the same. Then choose the cross and explain why the network cannot decide.',
    labModelNote: 'The two filters and the final scores were written by hand to keep the example readable. A trained network learns many filters from labelled pictures.',
    sources: [s.learning, s.stanford],
  }),
  lesson({
    id: 'object-detection', title: 'Object detection, boxes and duplicates',
    intuition: 'A detector draws two overlapping boxes around one patch. Use their positions and scores to decide whether they are duplicate reports or two separate objects.',
    summary: 'Interpret scored boxes and apply overlap-based decisions to duplicate detections.',
    prerequisites: ['cnn-classification', 'classical-segmentation'],
    concepts: [
      ['Predict the class and location together', 'An object detector returns scored instances with a class and a bounding box. One-stage detectors predict boxes directly. Two-stage detectors first propose regions that may hold an object and then refine them.\n\nState how a box is written. Here it is (left, top, right, bottom) in pixels, and the right and bottom edges are not included. Undo resizing and padding before comparing with annotations in the source frame.'],
      ['Use box overlap for geometry', 'Box intersection over union (IoU) divides overlap area by combined covered area. A confidence score estimates the strength of a prediction and a separate IoU cutoff tests localisation. The two answer different questions.\n\n**Non-maximum suppression** removes a box if it overlaps a higher-scoring box of the same class by more than a chosen IoU. Close real neighbours can be suppressed too.'],
      ['Make evaluation matches one-to-one', 'In a simple evaluation protocol, rank predictions by confidence within a class. Match each prediction to the best still-unmatched reference above the IoU cutoff in that image. Additional detections of the same object can become false positives. Declare a tie rule before reporting metrics.'],
    ],
    figureAfter: 'Predict the class and location together',
    conceptFigures: { 'Use box overlap for geometry': 'box-overlap', 'Make evaluation matches one-to-one': 'one-to-one-matching' },
    example: ['Compute overlap between two boxes', 'Boxes [0, 0, 4, 4] and [2, 0, 6, 4] each cover 16 px². Their intersection covers 8 px² and union 24 px², so IoU is 1/3.'],
    practice: ['A 0.95-confidence box overlaps its best reference at 0.42 IoU. The evaluation cutoff is 0.50. Is it a match?', 'It fails the localisation constraint. At an operating confidence threshold below 0.95, the unmatched box is a false positive and the still-unmatched reference contributes a false negative.'],
    check: ['Two boxes cover the only reference object above the IoU cutoff. How many can count as true positives?', ['Zero', 'One', 'Two'], 1, 'The reference is assigned once. The other accepted box is a duplicate false positive.'],
    lab: 'evaluation', labOptions: { initialConfidence: 0.9, initialIou: 0.5 },
    labPrompt: 'Lower the confidence cutoff from 0.90. The duplicate enters at 0.85 as a false box, before the second object is found at 0.70.',
    labModelNote: 'The fixture specifies boxes and scores for one class in one frame, so the ranking can be checked by hand.',
    sources: [s.recognition, s.stanford, s.coco],
  }),
  lesson({
    id: 'learned-segmentation', title: 'Semantic and instance segmentation',
    intuition: 'Two patches touch in the image. A class mask can count their combined area. To count the patches separately, the output has to keep their identities apart.',
    summary: 'Choose class-per-pixel or object-per-mask outputs for a measurement task.',
    prerequisites: ['cnn-classification', 'object-detection', 'classical-segmentation'],
    concepts: [
      ['Decide what identity the output must preserve', 'Semantic segmentation labels each pixel by class. Touching objects of one class can share a contiguous region. Instance segmentation predicts a separate mask for each object, with its own class and identity in that frame. \n\nMask R-CNN is a detector that also predicts a mask inside each box. Panoptic segmentation gives separate masks to things you can count, such as boats, and one label to things you cannot, such as water.'],
      ['Read a dense model output', 'A semantic model can return one logit plane per class at each image location. The first half of such a network, the encoder, makes the picture smaller while it builds features. The second half, the decoder, brings the result back to full size.\n\nLabel maps usually store a class number in each pixel and a special number for pixels to ignore. If you resize or turn a label map, take the nearest pixel and do not blend. Halfway between class 1 and class 3 is not class 2.'],
      ['Evaluate the spatial error you care about', '**Mean IoU** is the average of the IoU of each class. State what you do when a class is absent. A global pixel count can hide errors on rare classes. Compare boundary errors or object-level metrics when the intended use depends on gaps, counts or narrow structures.'],
    ],
    figureAfter: 'Decide what identity the output must preserve',
    conceptFigures: { 'Read a dense model output': 'score-planes', 'Evaluate the spatial error you care about': 'rare-class-accuracy' },
    example: ['Calculate semantic labels from dense scores', m`For logits with shape [B, C, H, W], selecting the highest logit over C yields [B, H, W] class IDs.

~~~python
import torch

logits = torch.tensor([[[[1., 4.]], [[2., 3.]]]])
labels = logits.argmax(dim=1)
assert labels.tolist() == [[[1, 0]]]
~~~

This example exercises output interpretation. Pixel labels alone supply no separate identity for touching objects of the same class.`],
    practice: ['Two touching debris pieces are both labelled debris by a semantic model. Can their count always be inferred from connected components?', 'Touching pieces can form one connected region, so the component count can be one. Separate instance labels or another cue for the boundary are needed.'],
    check: ['Which output supports counting separate touching objects of the same class?', ['An image-wide class label', 'One class mask with no object identities', 'A separate mask for each object instance'], 2, 'Instance masks retain object identity even when pixels of the same class touch.'],
    lab: 'segmentation', labOptions: { initialMethod: 'adaptive', initialOffset: 9 },
    labPrompt: 'Change the local mean offset and compare the missed pixels with the overlap. Explain why the overlap of a mask does not check the number of objects.',
    labModelNote: 'This lab uses thresholded class masks as a numeric stand-in for predicted semantic labels. It does not run a learned model.',
    sources: [s.recognition, s.stanford, s.mask],
  }),
  lesson({
    id: 'training-data-and-transfer', title: 'Annotation, augmentation and transfer learning',
    intuition: 'If you flip an image during training, its marked box also has to move. Check the label after the change, and keep closely related frames together when setting aside evaluation data.',
    summary: 'Define labels, split correlated captures safely and adapt a pretrained model.',
    prerequisites: ['learned-segmentation'],
    concepts: [
      ['Write a label contract', 'Define classes, boundary conventions, partial objects, annotation uncertainty and ignore regions. Have two people label the same sample separately and settle their disagreements.\n\nFor site-based monitoring, keep entire sites, recording dates or devices together across splits as appropriate. If nearly identical frames are on both sides of the split, the score will be too good.'],
      ['Transform every dependent label together', '**Augmentation** makes extra training pictures by changing existing ones in ways that could really occur. After a horizontal flip, update box coordinates, masks and any orientation-sensitive classes. Vary brightness or blur within conditions the task should handle. Keep validation and test representative of actual deployment and avoid fitting preprocessing to test data.'],
      ['Compare transfer with a simple baseline', '**Transfer learning** starts from a model that was trained on other pictures. As a baseline, keep its layers frozen and train only a new last part, called the head. Then consider **fine-tuning**, which also adjusts some or all of the older layers.\n\nChoose between models with a validation group and keep a final group for the evaluation. Prepare pictures exactly as the original model expects.\n\nSome layers, such as batch normalisation, also keep running averages of the data. Freezing the weights does not freeze these averages, so handle them separately.'],
    ],
    figureAfter: 'Transform every dependent label together',
    conceptFigures: { 'Write a label contract': 'split-by-site', 'Compare transfer with a simple baseline': 'frozen-or-tuned' },
    example: ['Flip a half-open box', m`For width 100 px and horizontal interval [20, 35), the flipped interval is [100−35, 100−20) = [65, 80).

~~~python
# Requires PyTorch and torchvision with the ResNet-18 weight asset.
from torchvision.models import resnet18, ResNet18_Weights
from torch import nn

weights = ResNet18_Weights.DEFAULT
model = resnet18(weights=weights)
model.requires_grad_(False)
model.fc = nn.Linear(model.fc.in_features, 2)
model.eval()  # Keep frozen batch-normalisation statistics fixed.
preprocess = weights.transforms()  # Apply to RGB inputs.
# Optimise only model.fc.parameters() for the frozen-feature baseline.
~~~`],
    practice: ['Frames from one two-minute clip share lighting and background. How should they be assigned to train and test?', 'Put the entire clip on one side. If generalisation to new sites is the claim, group by site so clips from that site stay together too.'],
    check: ['What should change when horizontally flipping a training image with object boxes?', ['Only the pixel array', 'The pixel array and the box coordinates', 'Only the class order'], 1, 'A geometric augmentation changes the object locations. Transform their annotations into the same coordinates.'],
    sources: [s.learning, s.transfer, s.stanford],
  }),
  lesson({
    id: 'vision-transformers-and-language', title: 'Vision transformers and image–language models',
    intuition: 'Split a picture into small squares and give each square a position. Smaller squares preserve more local detail and give the model more pieces to compare.',
    summary: 'Explain patch tokens and test the scope of a multimodal model’s outputs.',
    prerequisites: ['cnn-classification', 'training-data-and-transfer'],
    concepts: [
      ['Represent images as patch sequences', 'A Vision Transformer (ViT) cuts the picture into patches. It turns each patch into a **token**, a list of numbers, and adds the position of the patch.\n\n**Self-attention** lets every token collect information from the others. A learned comparison decides how much each one counts.\n\nSmaller patches keep finer detail but give more tokens. When every token is compared with every other, twice as many tokens need four times as many comparisons.'],
      ['Connect image and language representations', 'Contrastive Language–Image Pre-training (CLIP) learns to turn a picture and a text into lists of numbers called **embeddings**. A picture and its own description should end up close together, and a mismatched pair further apart.\n\nTo use the model, compare the image embedding with embeddings of candidate text labels. Other multimodal models generate text or answer questions from images. Test their descriptions on your own task. They may leave out small or unclear things.'],
      ['Measure prompt and domain dependence', 'The **prompt** is the text you give the model. Reword it and add plausible wrong labels, then compare the results on held-out images. A score has meaning only next to the other labels and for the same model.\n\nSuch a model can help choose which images a person should look at first. A measured object count needs spatial evidence and verification against known examples.'],
    ],
    figureAfter: 'Represent images as patch sequences',
    conceptFigures: { 'Represent images as patch sequences': 'attention-pairs', 'Connect image and language representations': 'shared-space', 'Measure prompt and domain dependence': 'prompt-ranking' },
    example: ['Count patches and attention pairs', 'A 224 × 224 image gives 14 × 14 = 196 image tokens with 16 × 16 patches, before adding special tokens. With 8 × 8 patches it gives 784 tokens. If the architecture uses dense attention over image tokens, it compares about 16 times as many token pairs.'],
    practice: ['The label “floating vegetation” ranks first under one prompt and second after paraphrasing. What should you measure before using the result?', 'Report prediction stability across a declared prompt set and evaluate error on held-out examples across sites and conditions. Check that any measurement step has appropriate spatial outputs.'],
    check: ['What can a high CLIP similarity between an image and a text label supply directly?', ['A ranking signal for that image–text pair', 'A calibrated probability for each pixel', 'A surveyed area in square metres'], 0, 'Embedding similarity ranks associations. Calibration, localisation and physical scale need additional evidence.'],
    lab: 'patches',
    labPrompt: 'Go from 32 px patches to 16 px and then to 8 px. Compare the patches and pairs. Move the chosen patch down and see which places it links to.',
    labModelNote: 'The links compare mean brightness only. A trained transformer compares learned descriptions, and its attention weights are not always a faithful explanation of its answer.',
    sources: [s.stanford, s.vit, s.clip],
  }),
];
