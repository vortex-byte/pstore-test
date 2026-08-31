ALTER TABLE `invoices` ADD `buyer_name` varchar(150) NOT NULL;--> statement-breakpoint
CREATE INDEX `idx_invoices_product_id` ON `invoices` (`product_id`);--> statement-breakpoint
CREATE INDEX `idx_invoices_status` ON `invoices` (`status`);--> statement-breakpoint
CREATE INDEX `idx_transactions_invoice_id` ON `transactions` (`invoice_id`);--> statement-breakpoint
CREATE INDEX `idx_transactions_tripay_ref` ON `transactions` (`tripay_reference`);