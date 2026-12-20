export interface DateAdapter {
	toISOString(timestamp: number, timezone?: string): string;
	isValidTimezone(timezone: string): boolean;
}
