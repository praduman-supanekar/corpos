import { Link, usePage } from '@inertiajs/react';
import {
    Boxes,
    Image,
    LayoutGrid,
    MessageSquare,
    Package,
    Settings,
    ShoppingBag,
    Star,
    Tag,
    Ticket,
    Users,
    Video,
    Warehouse,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import type { NavItem } from '@/types';

const catalog: NavItem[] = [
    { title: 'Dashboard', href: '/admin', icon: LayoutGrid },
    { title: 'Products', href: '/admin/products', icon: Package },
    { title: 'Categories', href: '/admin/categories', icon: Boxes },
    { title: 'Brands', href: '/admin/brands', icon: Tag },
    { title: 'Collections', href: '/admin/collections', icon: Warehouse },
    { title: 'Orders', href: '/admin/orders', icon: ShoppingBag },
    { title: 'Customers', href: '/admin/customers', icon: Users },
    { title: 'Coupons', href: '/admin/coupons', icon: Ticket },
    { title: 'Reviews', href: '/admin/reviews', icon: Star },
    { title: 'Banners', href: '/admin/banners', icon: Image },
    { title: 'Reels', href: '/admin/reels', icon: Video },
    { title: 'Bulk inquiries', href: '/admin/inquiries', icon: MessageSquare },
    { title: 'Messages', href: '/admin/messages', icon: MessageSquare },
    { title: 'Pages', href: '/admin/pages', icon: LayoutGrid },
    { title: 'Homepage', href: '/admin/homepage', icon: LayoutGrid },
];

const adminOnly: NavItem[] = [
    { title: 'Settings', href: '/admin/settings', icon: Settings },
    { title: 'Team', href: '/admin/team', icon: Users },
];

export function AppSidebar() {
    const { auth } = usePage().props;
    const role = auth.user?.role;
    const items = role === 'admin' || role === 'staff'
        ? [...catalog, ...(role === 'admin' ? adminOnly : [])]
        : [{ title: 'My account', href: '/account', icon: Users }];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={role === 'admin' || role === 'staff' ? '/admin' : '/'} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <NavMain items={items} />
            </SidebarContent>
            <SidebarFooter>
                <NavFooter items={[{ title: 'View store', href: '/', icon: ShoppingBag }]} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
