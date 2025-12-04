export interface MessageTarget {
  name: string;
  message: string;
}

export interface ScheduledMessage {
  cronExpression: string;
  target: string;
  message: string;
}

export interface AutoReplyRule {
  keyword: string;
  response: string;
}

export interface BrowserConfig {
  headless: boolean;
  width: number;
  height: number;
  userDataDir?: string;
}

export interface LineControllerOptions {
  browserConfig: BrowserConfig;
  autoReply?: boolean;
  autoReplyRules?: AutoReplyRule[];
}
