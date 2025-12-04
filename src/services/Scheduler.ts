import * as cron from 'node-cron';
import { ScheduledMessage } from '../types';
import { LineController } from './LineController';

export class Scheduler {
  private tasks: Map<string, cron.ScheduledTask> = new Map();
  private lineController: LineController;

  constructor(lineController: LineController) {
    this.lineController = lineController;
  }

  /**
   * スケジュールされたメッセージを追加
   */
  addScheduledMessage(id: string, scheduledMessage: ScheduledMessage): boolean {
    if (this.tasks.has(id)) {
      console.warn(`スケジュール ${id} は既に存在します`);
      return false;
    }

    if (!cron.validate(scheduledMessage.cronExpression)) {
      console.error(`無効なCRON式: ${scheduledMessage.cronExpression}`);
      return false;
    }

    const task = cron.schedule(scheduledMessage.cronExpression, async () => {
      console.log(`スケジュール実行: ${id}`);
      try {
        await this.lineController.sendMessageToTarget({
          name: scheduledMessage.target,
          message: scheduledMessage.message
        });
      } catch (error) {
        console.error(`スケジュール実行エラー (${id}):`, error);
      }
    });

    this.tasks.set(id, task);
    console.log(`スケジュール ${id} を追加しました: ${scheduledMessage.cronExpression}`);
    return true;
  }

  /**
   * スケジュールを削除
   */
  removeScheduledMessage(id: string): boolean {
    const task = this.tasks.get(id);
    if (!task) {
      console.warn(`スケジュール ${id} が見つかりません`);
      return false;
    }

    task.stop();
    this.tasks.delete(id);
    console.log(`スケジュール ${id} を削除しました`);
    return true;
  }

  /**
   * すべてのスケジュールを停止
   */
  stopAll(): void {
    this.tasks.forEach((task, id) => {
      task.stop();
      console.log(`スケジュール ${id} を停止しました`);
    });
    this.tasks.clear();
  }

  /**
   * アクティブなスケジュールの一覧を取得
   */
  getActiveSchedules(): string[] {
    return Array.from(this.tasks.keys());
  }
}
