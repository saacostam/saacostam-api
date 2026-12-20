export interface DateAdapter {
	toISOString(timestamp: number, timezone?: string): string;
}
