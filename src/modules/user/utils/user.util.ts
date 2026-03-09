
import Password from "node-php-password";
import { MarketingLeads } from "../entities/marketing-lead.entity";

export class UserUtils {

    public async encryptPassword(password: string): Promise<string> {
        const options = {
            cost: 10
        }
        return await Password.hash(password, "PASSWORD_DEFAULT", options);
    }


    public getFileNameFromURL(url: string) {

        let filename = '';
        try {
            return filename = new URL(url).pathname.split('/').pop();
        } catch (e) {
            console.error(e);
        }
    }

    public async getRoleForAdmin(roles: any[]) {
        if (roles.length > 1) {
            //iterate through all roles
            let roleHierarchy = ['owner', 'admin', 'employee'];
            let highestRole = null;
            roles.forEach((roleData) => {
                let role = roleData.role;
                if (roleHierarchy.includes(role)) {
                    if (highestRole === null) {
                        highestRole = role;
                    } else {
                        // Compare the index in the hierarchy list
                        if (roleHierarchy.indexOf(role) < roleHierarchy.indexOf(highestRole)) {
                            highestRole = role;
                        }
                    }
                }
            })

            return highestRole;
        } else {
            return roles[0].role;
        }
    }

    public populateMarketingLead(
        marketingLead: MarketingLeads,
        data: {
            first_name: string;
            last_name: string;
            customer_id: number;
            email: string;
            mobile: string;
            referral_source: string;
            referral_source_name: string;
            status: string;
            sales_rep_id: number;
            market_id: number;
            isNew: boolean;
        }
    ) {
        marketingLead.first_name = data.first_name;
        marketingLead.last_name = data.last_name;
        marketingLead.customer_id = data.customer_id;
        marketingLead.email = data.email;
        marketingLead.mobile = data.mobile;

        if (data.isNew) {
            marketingLead.added_ts = new Date();
        }

        marketingLead.referral_source = data.referral_source;
        marketingLead.referral_source_name = data.referral_source_name;
        marketingLead.status = data.status;
        marketingLead.sales_rep_id = data.sales_rep_id;
        marketingLead.market_id = data.market_id;

        return marketingLead;
    }


}