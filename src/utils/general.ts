import { Admin, Vendor } from 'src/entities';
import { v4 as uuidv4 } from 'uuid';
import { casinobuf } from './global';
import { AdminRole, Provider } from './enums';
import * as moment from "moment-timezone";
import * as crypto from 'crypto';

export const getBasicAccountInfo = (admin: Admin) => {
  return {
    username: admin.username,
    money: admin.money,
    memo: admin.memo,
    commission: admin.commission,
    usercount: admin.user_count,
    apikey: admin.api_key,
    role: admin.role,
  };
};

export const generateAPIKey = () => {
  return uuidv4();
};

export const generateRandomString = (length: number) => {
  const baseString =
    'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let value = '';
  for (let i = 0; i < length; i++) {
    value += baseString[Math.floor(Math.random() * baseString.length)];
  }
  return value;
};

export const changeVendorName = (vendorName: string, provider: Provider): string => {
  const vendor_index = casinobuf.vendors.findIndex((x: Vendor) => x.name[provider] == vendorName);
  if (vendor_index < 0) return 'unknown';
  return casinobuf.vendors[vendor_index].vendor;
};

export const getStartOfToday = (difference: number = 0) => {
  moment.tz.setDefault('Asia/Seoul');   
  return moment().startOf('day').add(difference, 'd').toDate();
}

export const getStartOfMonth = (difference: number = 0) => {
  moment.tz.setDefault('Asia/Seoul');   
  return moment().startOf('month').add(difference, 'M').toDate();
}

export const checkDirectParent = (parent: AdminRole, child: AdminRole): boolean => {
  if (parent == AdminRole.Admin) return child == AdminRole.Agent8;
  return child + 1 == parent;
}

export const generateHmacSHA256 = (data: any, secretKey: string): string => {
  const json = JSON.stringify(data);

  return crypto
    .createHmac('sha256', secretKey)
    .update(json)
    .digest('hex'); // 또는 'base64'
}