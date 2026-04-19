import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Wallet,
  ShoppingBag,
  Settings,
  ChevronRight,
  UserCircle,
  LogOut,
  ChevronsUpDown,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/constants/routes';

const NAV_ITEMS = [
  { label: '대시보드', icon: LayoutDashboard, href: ROUTES.DASHBOARD },
  { label: '회원 관리', icon: Users, href: ROUTES.MEMBERS },
  { label: '회비 현황', icon: Wallet, href: ROUTES.DUES },
  { label: '발주 관리', icon: ShoppingBag, href: ROUTES.ORDERS },
  { label: '설정', icon: Settings, href: ROUTES.SETTINGS },
] as const;

export function AppSidebar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b px-4 py-3">
        <div className="flex items-center gap-2 font-semibold text-lg">
          <span className="text-primary">🏸</span>
          <span className="group-data-[collapsible=icon]:hidden">Crewly</span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>메뉴</SidebarGroupLabel>
          <SidebarMenu>
            {NAV_ITEMS.map(({ label, icon: Icon, href }) => (
              <SidebarMenuItem key={href}>
                <SidebarMenuButton
                  isActive={pathname === href}
                  tooltip={label}
                  render={<Link to={href} />}
                >
                  <Icon className="size-4" />
                  <span>{label}</span>
                  {pathname === href && (
                    <ChevronRight className="ml-auto size-4 opacity-50" />
                  )}
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton className="cursor-pointer" tooltip={user?.name ?? ''} />
                }
              >
                <Avatar className="size-6">
                  <AvatarFallback className="text-xs">
                    {user?.name.charAt(0) ?? '?'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col text-left text-xs group-data-[collapsible=icon]:hidden flex-1 min-w-0">
                  <span className="font-medium truncate">{user?.name ?? ''}</span>
                  <span className="text-muted-foreground">총무</span>
                </div>
                <ChevronsUpDown className="ml-auto size-4 opacity-50 group-data-[collapsible=icon]:hidden" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-48">
                <DropdownMenuItem onClick={() => navigate(ROUTES.PROFILE)}>
                  <UserCircle className="size-4 mr-2" />
                  마이페이지
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
                  <LogOut className="size-4 mr-2" />
                  로그아웃
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
