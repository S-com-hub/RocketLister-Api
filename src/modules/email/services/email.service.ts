import { ConsoleLogger, Inject, Injectable, InternalServerErrorException } from '@nestjs/common';
import { EmailUtils } from '../utils/email.util';
import { Listing } from "../../listing/entities/listing.entity";
import { Customer } from "../../user/entities/customer.entity";
import { SignTypesRepository } from "../../installation/repositories/sign/sign-type.repository";
import { RiderTypesRepository } from "../../installation/repositories/rider/rider-type.repository";
import { GroupInstructionsRepository } from "../../order/repositories/group-instruction.repository";
import path from "node:path";
import * as fs from "node:fs";
import * as handlebars from "handlebars";
import nodemailer, { Transporter } from "nodemailer";
import { TemplateService } from "./template.service";
import configuration from "../../../core/config/configuration";
import { templates } from "handlebars";

@Injectable()
export class EmailService {
  private transporter: Transporter;
  constructor(
    private readonly EmailUtils: EmailUtils,
    @Inject(SignTypesRepository.name)
    private readonly signTypeRepo: SignTypesRepository,
    @Inject(RiderTypesRepository.name)
    private readonly riderTypeRepo: RiderTypesRepository,
    @Inject(GroupInstructionsRepository.name)
    private readonly groupInstructionsRepository: GroupInstructionsRepository,
    private readonly templates: TemplateService,
  ) {
    this.transporter = nodemailer.createTransport({
      host: configuration().mail.host,
      port: configuration().mail.port,
      secure: configuration().mail.secure,
      auth: {
        user: configuration().mail.auth.user,
        pass: configuration().mail.auth.pass
      }
    }, {
      from: configuration().mail.defaultFrom
    })
  }

  async sendPasswordResetLink(email: string, url: string) {
    const name: string = this.EmailUtils.extractNameFromEmail(email);
    const html = await this.templates.render("password-reset", { url,name });
    return await this.transporter
      .sendMail({
        to: email,
        subject: "Reset Password",
        html
      })
      .then((e) => {
        return true;
      })
      .catch((er) => {
        throw new InternalServerErrorException("Cannot send the email");
      });
  }

  async sendNewAffiliateReferralNotification(email: string, referralData: any) {
    const {
      affiliate_name,
      affiliate_email,
      affiliate_phone,
      referral_name,
      referral_email,
      referral_phone,
    } = referralData;

    const html = await this.templates.render("new-affiliate-referral", {
      affiliate_name,
      affiliate_email,
      affiliate_phone,
      referral_name,
      referral_email,
      referral_phone,
    });
    return await this.transporter
      .sendMail({
        to: email,
        subject: "Your referral link is working!",
        html
      })
      .then((e) => {
        return true;
      })
      .catch((er) => {
        console.log(er);
        throw new InternalServerErrorException("Cannot send the email.");
      });
  }

  async sendNewAffiliateReferralMilestoneNotification(email: string, referralData: any) {
    const {
      affiliate_name,
      affiliate_email,
      affiliate_phone,
      referral_name,
      referral_email,
      referral_phone,
      referral_milestone
    } = referralData;
    const html = await this.templates.render("new-affiliate-referral-milestone", {
      affiliate_name,
      affiliate_email,
      affiliate_phone,
      referral_name,
      referral_email,
      referral_phone,
      referral_milestone,
    });
    return await this.transporter
      .sendMail({
        to: email,
        subject: "New Affiliate Referral Milestone Reached!",
        html
      })
      .then((e) => {
        return true;
      })
      .catch((er) => {
        console.log(er);
        throw new InternalServerErrorException("Cannot send the email.");
      });
  }

  async sendOrderSummary(email: string, orderSummary: any) {
    const {
      customerFirstName,
      customerName,
      customerEmail,
      listing,
      dateRequested,
      firstChoiceTime,
      secondChoiceTime,
      backupContactOption,
      packagePrice,
      packageServices,
      unselectedPackagePosts,
      unselectedPackageProducts,
      aLaCarteServices,
      discount,
      discountCode,
      orderTotal,
      serviceTimeHours,
      serviceTimeMinutes,
      packageName,
      originalTotal,
      excludePricing,
      tripFee,
      distanceCharge,
    } = orderSummary;
    const html = await this.templates.render("order-summary", {
      customerFirstName,
      customerName,
      customerEmail,
      listing,
      dateRequested,
      firstChoiceTime,
      secondChoiceTime,
      backupContactOption,
      packagePrice,
      packageServices,
      unselectedPackagePosts,
      unselectedPackageProducts,
      aLaCarteServices,
      discount,
      discountCode,
      orderTotal,
      originalTotal,
      serviceTimeHours,
      serviceTimeMinutes,
      packageName,
      excludePricing,
      tripFee,
      distanceCharge,
    });

    return await this.transporter
      .sendMail({
        to: email,
        subject: "Rocket Lister | Order Received ",
        html
      })
      .then((e) => {
        return true;
      })
      .catch((er) => {
        console.log(er);
        throw new InternalServerErrorException("Cannot send the email.");
      });
  }

  async removeInventory(customer_email_array, listing, requestedDate, itemInstalledAtProperty, instructions, subject) {
    const { address, city, state, zip_code } = listing;
    const hasInstructions = instructions && instructions.length > 0;
    const html = await this.templates.render("remove-inventory", {
      city,
      address,
      state,
      zip_code,
      requestedDate,
      instructions,
      hasInstructions,
      items: itemInstalledAtProperty
    });
    return await this.transporter.sendMail({
      to: [customer_email_array],
      subject: subject,
      html
    })
      .then((e) => {
        return true;
      })
      .catch((er) => {
        console.log(er);
        throw new InternalServerErrorException("Cannot send the email.");
      });

  }
  async inventoryPickup(sendEmail ,userPickupLocationData,inventoryItem,requestedDate,other){
    const { property_address, city, state, zip_code} = userPickupLocationData;
    const html = await this.templates.render("inventory-pick-up", {
      city,
      property_address,
      state,
      zip_code,
      requestedDate,
      inventoryItem,
      other
    });
    return await this.transporter.sendMail({
      to: sendEmail,
      subject: 'Inventory Pickup',
      html
    })
      .then((e) => {
        return true;
      })
      .catch((er) => {
        console.log(er);
        throw new InternalServerErrorException("Cannot send the email.");
      });
  }

  async sendScheduleUpdateConfirmation(emails, listing, requestedDate, action, fromDate, toDate, marketPhoneNumber) {
    let subject: string;
    switch (action) {
      case "Rescheduled":
        subject = `Reschedule Confirmation (${listing.address})`;
        break;
      case 'On Hold':
        subject = `On Hold Confirmation (${listing.address})`;
        break;
      case 'Cancel':
        subject = `Cancel Confirmation (${listing.address})`;
    }

    const html = await this.templates.render("schedule-update-confirmation", {
      listing,
      rescheduledDate: requestedDate,
      action,
      fromDate,
      toDate,
      marketPhoneNumber
    });

    return await this.transporter.sendMail({
      to: [emails],
      subject: subject,
      html
    }).then((e) => {
      return true;
    })
        .catch((er) => {
          console.log(er);
          throw new InternalServerErrorException("Cannot send the email.");
        });
  }


  async sendMessageNote(note) {
    const html = await this.templates.render("message-note", {
      note
    });
    return await this.transporter.sendMail({
      to: note.email,
      subject: "Customer Message for " + note.address,
      html
    })
      .then((e) => {
        return true;
      })
      .catch((er) => {
        console.log(er);
        throw new InternalServerErrorException("Cannot send the email.");
      });

  }

  async sendInternalOrderEmail(
    listing: Listing, customer: Customer, transaction: any,
    orderOnBehalfOf = null,
    inventoryData:[signs?:any, riders?:any,lockboxes?:any] = []
  ) {
    const env = process.env.NODE_ENV;
    let toEmail = (env === 'prod' || env === 'staging') ? 'info@rocketlister.com' : 'development@rocketlister.com';
    let emailSubject = (env === 'prod') ? "Customer placed order on React. WO#: " + listing.id : "TEST Customer placed order on React. WO# " + listing.id;

    let hasInventory = false;

    if (inventoryData['signs'].length > 0) {
      hasInventory = true;
      for (const index in inventoryData['signs']) {
        const sign = inventoryData['signs'][index];
        let signType = await this.signTypeRepo.getOne({id: sign.sign_id});
        inventoryData['signs'][index].description = signType.description;
        inventoryData['signs'][index].customer_id = signType.customer_id;
      }
    } else {
      inventoryData['signs'] = false;
    }

    if (inventoryData['riders'].length > 0) {
      hasInventory = true;
      for (const index in inventoryData['riders']) {
        const rider = inventoryData['riders'][index];
        let riderType = await this.riderTypeRepo.getOne({ id: rider.rider_id });
        inventoryData['riders'][index].description = riderType.description;
        inventoryData['riders'][index].customer_id = riderType.customer_id;
      }
    } else {
      inventoryData['riders'] = false;
    }

    if (inventoryData['rental_riders'].length > 0) {
      hasInventory = true;
      for (const index in inventoryData['rental_riders']) {
        const rider = inventoryData['rental_riders'][index];
        let riderType = await this.riderTypeRepo.getOne({ id: rider.rider_id });
        inventoryData['rental_riders'][index].description = riderType.description;
        inventoryData['rental_riders'][index].customer_id = riderType.customer_id;
      }
    } else {
      inventoryData['rental_riders'] = false;
    }

    if (inventoryData['lockboxes'].length > 0) hasInventory = true;
    if (inventoryData['posts'].length > 0) hasInventory = true;

    inventoryData['has_inventory'] = hasInventory;

    let confirmAptVia = "";
    switch (listing.access_time_date_more_important) {
      case "fbon":
        confirmAptVia = "Book next available time";
        break;
      case "fbot":
        confirmAptVia = "Text";
        break;
      case "fboe":
        confirmAptVia = "Email";
        break;
      case "fbop":
        confirmAptVia = "Phone Call";
        break;
    }
    listing.access_time_date_more_important = confirmAptVia;

    const instructions = await this.groupInstructionsRepository.getAll(
      {listing_id: listing.id},
      null,
      ['groupInstructionType']
      )
    ;
    const html = await this.templates.render("internal-order-summary", {
      listing,
      customer,
      transaction,
      orderOnBehalfOf,
      inventoryData,
      groupInstructions: instructions[0]
    });

    return await this.transporter.sendMail({
      to: toEmail,
      subject: emailSubject,
      html
    }).then().catch(er => console.error(er))
  }

  renderTemplate(templateName: string, context: any) {
      const filePath = path.join(__dirname, '../templates/pages', `${templateName}.hbs`);
      if (!fs.existsSync(filePath)) {
          throw new Error(`Template "${templateName}" not found at ${filePath}`);
      }
      const source = fs.readFileSync(filePath, 'utf8');

      const layoutFilepath = path.join(__dirname, '../templates/partials', `layout.hbs`);
      const layoutSource = fs.readFileSync(layoutFilepath, 'utf8');
      const layoutTemplate = handlebars.compile(layoutSource);
      handlebars.registerPartial('layout', layoutTemplate);
      try {
          const template = handlebars.compile(source);
          return template(context);
      } catch (e) {
          throw new InternalServerErrorException(e.message);
      }
  }

  getPreviewContext(templateName: string) {
    let context = {};

    switch (templateName) {
      case 'order-summary':
        context = {
          customerFirstName: 'TestCustomer',
          customerName: 'TestCustomer LastName',
          customerEmail: 'test@test.test',
          dateRequested: 'today',
          firstChoiceTime: 'anytime',
          secondChoiceTime: 'anytime',
          backupContactOption: 'fbop',
          packagePrice: 123,
          packageServices: [
              {name: 'unlimited photos', price: 'included'},
              {name: 'other test service', price: 'included'},
          ],
          unselectedPackageProducts: [
            {name: 'MLS Entry', price: '20'},
            {name: 'Single Property Website', price: '5'},
          ],
          unselectedPackagePosts: [
            {name: 'Standard Post', price: '20'},
          ],
          aLaCarteServices: [
              {name: 'H-Frame Install', price: 65},
          ],
          discount: 0,
          orderTotal: 188,
          serviceTimeHours: 1,
          originalTotal: 123,
          serviceTimeMinutes: 0,
          discountCode: null,
          packageName: 'Essential',
          excludePricing: false,
          tripFee: null,
          distanceCharge: null,
          listing: {
              address: '123 test ave',
              unit_number: 0,
              id: 456123,
              special_instructions: 'none'
          }};
          break;
      default:
          context = {}
    }

      return context;
  }
  async sendRequestQuote(note: import('../../../modules/contact/dto/requestQuote.dto').RequestQuoteDTO) {
    const html = await this.templates.render("request-quote", { note });
    return await this.transporter.sendMail({
      to: configuration().emails.quotesInbox,
      subject: "Request Quote",
      html
    })
      .then(() => true)
      .catch(() => {
        throw new InternalServerErrorException("Cannot send the email.");
      });
  }
}
