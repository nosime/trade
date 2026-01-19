/**
 * Telegram Bot client
 * Sends notifications via Telegram
 */

import { Signal } from '../../types';

export class TelegramClient {
  private botToken: string;
  private baseUrl: string;

  constructor(botToken: string) {
    this.botToken = botToken;
    this.baseUrl = `https://api.telegram.org/bot${botToken}`;
  }

  /**
   * Send a text message
   * @param chatId Chat ID to send message to
   * @param text Message text
   * @param parseMode Parse mode (default: 'HTML')
   * @returns Response from Telegram API
   */
  async sendMessage(
    chatId: string,
    text: string,
    parseMode: 'HTML' | 'Markdown' = 'HTML'
  ): Promise<any> {
    const url = `${this.baseUrl}/sendMessage`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: parseMode,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Telegram API error: ${response.status} - ${error}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error sending Telegram message:', error);
      throw error;
    }
  }

  /**
   * Format signal message for Telegram
   * @param signal Trading signal
   * @returns Formatted message string
   */
  formatSignalMessage(signal: Signal): string {
    const emoji = signal.direction === 'LONG' ? '🟢' : '🔴';
    const trend = signal.direction === 'LONG' ? '📈' : '📉';
    const trendText =
      signal.direction === 'LONG'
        ? 'Xu hướng tăng được xác nhận'
        : 'Xu hướng giảm được xác nhận';

    const time = new Date(signal.signal_time).toLocaleString('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

    const volCurrent = signal.volume_current
      ? this.formatVolume(signal.volume_current)
      : 'N/A';
    const vol1h = signal.volume_1h ? this.formatVolume(signal.volume_1h) : 'N/A';
    const vol24h = signal.volume_24h ? this.formatVolume(signal.volume_24h) : 'N/A';

    return `${emoji} ${signal.direction} ${signal.symbol} ${trend}
  ${signal.symbol} • ${signal.timeframe}

💰 Giá: $${signal.entry_price.toFixed(2)}

📊 Chỉ báo:
├ RSI: ${signal.rsi.toFixed(2)}
├ EMA: ${signal.ema.toFixed(2)}
└ WMA: ${signal.wma.toFixed(2)}

ATR: ${signal.atr.toFixed(4)}

Rate: ${signal.rate_step1_2}|${signal.rate_step2_3}|${signal.rate_step3_4}|${signal.rate_step4_entry}

Vol: ${volCurrent}|${vol1h}|${vol24h}

⏰ ${time}

${trend} ${trendText}

#${signal.direction} #${signal.symbol} #${signal.timeframe}
#${signal.direction}_${signal.symbol}
#${signal.direction}_${signal.timeframe}
#${signal.symbol}_${signal.timeframe}
#${signal.direction}_${signal.symbol}_${signal.timeframe}`;
  }

  /**
   * Format volume with K, M, B suffixes
   */
  private formatVolume(volume: number): string {
    if (volume >= 1000000000) {
      return `${(volume / 1000000000).toFixed(2)}B`;
    } else if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(2)}M`;
    } else if (volume >= 1000) {
      return `${(volume / 1000).toFixed(2)}K`;
    } else {
      return volume.toFixed(2);
    }
  }

  /**
   * Send signal notification
   * @param signal Trading signal
   * @param chatId Chat ID to send to
   * @returns Response from Telegram API
   */
  async sendSignalNotification(signal: Signal, chatId: string): Promise<any> {
    const message = this.formatSignalMessage(signal);
    return this.sendMessage(chatId, message);
  }

  /**
   * Test connection to Telegram
   * @returns Bot info if successful
   */
  async testConnection(): Promise<any> {
    const url = `${this.baseUrl}/getMe`;

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Telegram API error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Error testing Telegram connection:', error);
      throw error;
    }
  }
}
