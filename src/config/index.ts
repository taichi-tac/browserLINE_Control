import dotenv from 'dotenv';
import { BrowserConfig, LineControllerOptions, AutoReplyRule } from '../types';

dotenv.config();

export const browserConfig: BrowserConfig = {
  headless: process.env.HEADLESS === 'true',
  width: parseInt(process.env.BROWSER_WIDTH || '1280'),
  height: parseInt(process.env.BROWSER_HEIGHT || '800'),
  userDataDir: './user-data'
};

export const autoReplyRules: AutoReplyRule[] = [
  {
    keyword: 'こんにちは',
    response: 'こんにちは！何かお手伝いできることはありますか？'
  },
  {
    keyword: 'ありがとう',
    response: 'どういたしまして！'
  }
];

export const lineControllerOptions: LineControllerOptions = {
  browserConfig,
  autoReply: process.env.AUTO_REPLY_ENABLED === 'true',
  autoReplyRules
};
