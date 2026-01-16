import { OrderStatusAction } from 'src/app/Orders/order.const';

export const statusMapping: any = {
  booked: OrderStatusAction.MARK_AS_PICKED_UP,
  dispatched: OrderStatusAction.MARK_AS_PICKED_UP,
  'in-transit': OrderStatusAction.MARK_AS_DELIVERED,
  delivered: OrderStatusAction.MARK_AS_COMPLETED,
  claim: OrderStatusAction.MARK_AS_COMPLETED,
  dispute: OrderStatusAction.MARK_AS_COMPLETED,
  'invoice-created': OrderStatusAction.MARK_AS_PAID,
  'invoice-sent': OrderStatusAction.MARK_AS_PAID,
  'invoice-paid': OrderStatusAction.MARK_AS_PAID,
  completed: OrderStatusAction.MARK_AS_COMPLETED,
};
