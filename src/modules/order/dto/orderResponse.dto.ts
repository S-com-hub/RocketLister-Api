export class OrderResponseDto {

    id: number;

    customer_id: number;

    created_ts: string;

    payment_method: string;

    payment_description: string;

    discount_id: number;

    discount_amount: number;

}

export default OrderResponseDto;