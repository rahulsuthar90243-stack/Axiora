import { Outlet, useLocation } from 'react-router-dom';
import Header from '../components/Header'
import Sidebar from '../components/Sidebar';



export default function DashboardLayout({
	headerProps = {},
	sidebarProps = {},
}) {
	const { pathname } = useLocation();
	const isMessagesPage = pathname.endsWith('/messages');
	const isCopilotPage = pathname.endsWith('/ai-copilot');
	const isFullHeightPage = isMessagesPage || isCopilotPage;
	const breadcrumb = pathname.startsWith('/admin/finance')
		? 'Finance'
		: isMessagesPage
			? 'Messages'
		: headerProps.breadcrumb;

	return (
		<div className="flex h-dvh overflow-hidden bg-slate-100">
			<Sidebar
				{...sidebarProps}
				activeItem={isMessagesPage ? 'Messages' : sidebarProps.activeItem}
			/>
			<div className="flex min-w-0 flex-1 flex-col">
				<Header
					title={headerProps.title ?? 'Dashboard'}
					{...headerProps}
					breadcrumb={breadcrumb}
				/>
				<main
					className={`min-h-0 flex-1 ${isFullHeightPage ? 'overflow-hidden' : 'overflow-y-auto'}`}
					aria-label="Page content"
				>
					<div className={`mx-auto w-full max-w-[1600px] ${isMessagesPage ? 'h-full' : isCopilotPage ? 'h-full p-4 sm:p-6' : 'p-4 sm:p-6'}`}>
						<Outlet />
					</div>
				</main>
			</div>
		</div>
	)
}
