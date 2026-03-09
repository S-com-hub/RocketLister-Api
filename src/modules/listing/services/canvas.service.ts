import { CanvasGradient, CanvasPattern, CanvasRenderingContext2D, Image } from "canvas";

export class CanvasService {
  addSquare(context: CanvasRenderingContext2D, size: { w: any; h: any; }, location: { x: any; y: any; }, color: string | CanvasGradient | CanvasPattern){
    context.fillStyle = color;
    context.fillRect(location.x, location.y, size.w, size.h);
  }

  addDefaultTemplateText(context: CanvasRenderingContext2D, location, text, textType){
    switch (textType) {
      case "primary_name":
        context.font = 'bold 70px customFont';
        context.fillStyle = 'white';
        break;
      case 'primary_phone':
        context.font = '70px customFont';
        context.fillStyle = 'black';
        break;
      case 'primary_email':
      case 'primary_website':
      case 'primary_license':
        context.font = '30px customFont';
        context.fillStyle = 'black';
        break;
    }

    context.textAlign = 'left';
    context.fillText(text, location.x, location.y, 875)
  }

  addCoListerPrimaryInfo(context: CanvasRenderingContext2D, primaryContact, primaryImage: Image) {
    const image = primaryImage;
    const targetSize = { width: 262, height: 349 };
    const scaleFactor = (image.width >= targetSize.width) ? (targetSize.width / image.width) :
      (image.width >= image.height) ? (targetSize.width / image.width) : (targetSize.height/image.height);

    const scaledSize = { width: scaleFactor * image.width, height: scaleFactor * image.height };

    let offset = {x: 0, y: 0};

    if (targetSize.height > scaledSize.height) offset.y = (targetSize.height - scaledSize.height)/2;
    if (targetSize.width > scaledSize.width) offset.x = (targetSize.width - scaledSize.width)/2;

    const imagePosition = { x: 15 + offset.x, y: 930 + offset.y };

    const borderWidth = 7;
    // this.addSquare(context, {w: scaledSize.width + (borderWidth * 2), h: scaledSize.height + (borderWidth * 2)},
    // {x: imagePosition.x - borderWidth, y: imagePosition.y - borderWidth}, 'white');
    context.drawImage(image, imagePosition.x, imagePosition.y, scaledSize.width, scaledSize.height);

    // add name
    context.font = 'bold 60px customFont';
    context.fillStyle = 'white';
    context.textAlign = 'left';
    context.fillText(primaryContact.name, 300, 1045, 650);
    // add phone
    context.font = 'bold 30px customFont';
    context.fillStyle = 'black';
    context.textAlign = 'left';
    context.fillText(primaryContact.phone, 385, 1140);
    // add email
    context.font = '30px customFont';
    context.fillText(primaryContact.email, 385, 1180);
    // add website
    if (primaryContact.website_url) {
      context.fillText(primaryContact.website_url, 385, 1220);
    }
    // add license number
    if (primaryContact.license_url) {
      context.fillText('LIC# ' + primaryContact.license_number.toUpperCase(), 345, 1260);
    }
  }

  addCoListerSecondaryInfo(context: CanvasRenderingContext2D, secondaryContact, secondaryHeadshot: Image) {
    const image = secondaryHeadshot;
    const targetSize = {width: 262, height: 349};
    const scaleFactor = (image.width >= targetSize.width) ? (targetSize.width / image.width) :
      (image.width >= image.height) ? (targetSize.width / image.width) : (targetSize.height/image.height);


    const scaledSize = { width: scaleFactor * image.width, height: scaleFactor * image.height };
    let offset = {x: 0, y: 0};

    if (targetSize.height > scaledSize.height) offset.y = (targetSize.height - scaledSize.height)/2;
    if (targetSize.width > scaledSize.width) offset.x = (targetSize.width - scaledSize.width)/2;

    const imagePosition = {
      x: 1640 + offset.x,
      y: 930 + offset.y
    };
    const borderWidth = 7;
    // this.addSquare(context, {w: scaledSize.width + (borderWidth * 2), h: scaledSize.height + (borderWidth * 2)},
    //   {x: imagePosition.x - borderWidth, y: imagePosition.y - borderWidth}, 'white');
    context.drawImage(image, imagePosition.x, imagePosition.y, scaledSize.width, scaledSize.height);

    // add name
    context.font = 'bold 60px customFont';
    context.fillStyle = 'white';
    context.textAlign = 'right';
    context.fillText(secondaryContact.name, 1610, 1045, 650);
    // add phone
    context.font = 'bold 30px customFont';
    context.fillStyle = 'black';
    context.textAlign = 'left';
    context.fillText(secondaryContact.phone, 1160, 1140);
    // add email
    context.font = '30px customFont';
    context.fillText(secondaryContact.email, 1160, 1180);
    // add website
    if (secondaryContact.website_url) {
      context.fillText(secondaryContact.website_url, 1160, 1220);
    }
    // add license number
    if (secondaryContact.license_url) {
      context.fillText('LIC# ' + secondaryContact.license_number.toUpperCase(), 1120, 1260);
    }
  }

  addCoListerBrokerageLogo(context: CanvasRenderingContext2D, brokerageImage: Image, baseImage: Image) {
    const image = brokerageImage;
    const targetSize = {width: 260, height: 155};
    const scaleFactor = (image.width > image.height) ? (targetSize.width / image.width) : (targetSize.height/image.height);

    const scaledSize = { width: scaleFactor * image.width, height: scaleFactor * image.height };
    let offset = {x: 0, y: 0};

    if (targetSize.height > scaledSize.height) offset.y = (targetSize.height - scaledSize.height)/2;
    if (targetSize.width > scaledSize.width) offset.x = (targetSize.width - scaledSize.width)/2;

    const imagePosition = {
      x: (baseImage.width / 2) - (scaledSize.width / 2) - offset.x,
      y: 1100 + offset.y
    };

    context.drawImage(image, imagePosition.x, imagePosition.y, scaledSize.width, scaledSize.height);
  }
  addCoListerGradient(context: CanvasRenderingContext2D, primaryColor: string, size: { w: number; y: number; }, location: { x: number; y: number; }) {
    const gradient = context.createLinearGradient(0,0, size.w, 0);
    gradient.addColorStop(0, primaryColor);
    gradient.addColorStop(0.5, this.hexToRgb(primaryColor, 0));
    gradient.addColorStop(1, primaryColor);

    context.fillStyle = gradient;
    context.fillRect(location.x, location.y, size.w, size.y)
  }

  hexToRgb(hex, transparency) {
    // Remove the hash at the start if it's there
    hex = hex.replace(/^#/, '');

    // Parse the hex string into red, green, and blue components
    let r, g, b;
    if (hex.length === 3) {
      // If shorthand notation (#rgb), expand it to full notation (#rrggbb)
      r = parseInt(hex[0] + hex[0], 16);
      g = parseInt(hex[1] + hex[1], 16);
      b = parseInt(hex[2] + hex[2], 16);
    } else if (hex.length === 6) {
      r = parseInt(hex.slice(0, 2), 16);
      g = parseInt(hex.slice(2, 4), 16);
      b = parseInt(hex.slice(4, 6), 16);
    } else {
      throw new Error('Invalid hex color format');
    }

    return `rgba(${r}, ${g}, ${b}, ${transparency})`;
  }
}