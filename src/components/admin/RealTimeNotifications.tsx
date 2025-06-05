'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { FaBell, FaSpinner } from 'react-icons/fa';
import { useNotifications } from '@/contexts/NotificationContext';
import { useNotificationSounds } from '@/hooks/useNotificationSounds';
import NotificationSidebar from './NotificationSidebar';

interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'payment' | 'admin_login' | 'vin_request';
  isRead: boolean;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  category: 'general' | 'payment' | 'admin' | 'system' | 'user_activity';
  metadata?: any;
  createdAt: string;
}

export default function RealTimeNotifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  
  const { addNotification } = useNotifications();
  const { playNotificationSound } = useNotificationSounds();

  // Fetch notifications from API
  const fetchNotifications = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/notifications?limit=50');
      if (response.ok) {
        const data = await response.json();
        setNotifications(data.notifications || []);
        
        // Calculate unread count
        const unread = (data.notifications || []).filter((n: NotificationItem) => !n.isRead).length;
        setUnreadCount(unread);
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Handle new notification (would be called by WebSocket)
  const handleNewNotification = useCallback((notification: NotificationItem) => {
    setNotifications(prev => [notification, ...prev]);
    setUnreadCount(prev => prev + 1);
    
    // Play sound
    playNotificationSound(notification.type as any);
    
    // Show popup notification
    addNotification({
      type: notification.type as any,
      title: notification.title,
      message: notification.message,
      duration: 5000,
      priority: notification.priority,
      category: notification.category,
      metadata: notification.metadata,
    });
  }, [playNotificationSound, addNotification]);

  // Initialize notifications
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Set up real-time connection (using polling for now)
  useEffect(() => {
    // For now, simulate connection and use polling
    setIsConnected(true);

    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);

    return () => {
      clearInterval(interval);
      setIsConnected(false);
    };

    // TODO: Implement WebSocket connection
    // let ws: WebSocket | null = null;
    // const connectWebSocket = () => {
    //   try {
    //     const wsUrl = `ws://localhost:8080?token=admin-session&admin=true`;
    //     ws = new WebSocket(wsUrl);
    //     ws.onopen = () => setIsConnected(true);
    //     ws.onmessage = (event) => {
    //       const message = JSON.parse(event.data);
    //       if (message.type === 'notification') {
    //         handleNewNotification(message.data);
    //       }
    //     };
    //     ws.onclose = () => setIsConnected(false);
    //   } catch (error) {
    //     console.error('WebSocket error:', error);
    //   }
    // };
  }, [fetchNotifications]);

  // Mark notification as read
  const markAsRead = async (id: number) => {
    try {
      const response = await fetch(`/api/admin/notifications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead: true }),
      });

      if (response.ok) {
        setNotifications(prev =>
          prev.map(n => n.id === id ? { ...n, isRead: true } : n)
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    try {
      const response = await fetch('/api/admin/notifications/mark-all-read', {
        method: 'POST',
      });

      if (response.ok) {
        setNotifications(prev =>
          prev.map(n => ({ ...n, isRead: true }))
        );
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  };

  // Delete notification
  const deleteNotification = async (id: number) => {
    try {
      const response = await fetch(`/api/admin/notifications/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        const notification = notifications.find(n => n.id === id);
        setNotifications(prev => prev.filter(n => n.id !== id));
        
        if (notification && !notification.isRead) {
          setUnreadCount(prev => Math.max(0, prev - 1));
        }
      }
    } catch (error) {
      console.error('Failed to delete notification:', error);
    }
  };

  return (
    <>
      {/* Notification Bell Button */}
      <div className="relative">
        <button
          onClick={() => setIsSidebarOpen(true)}
          className={`
            relative p-2 rounded-lg transition-all duration-200
            ${unreadCount > 0 
              ? 'text-blue-600 bg-blue-50 hover:bg-blue-100' 
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }
          `}
          title={`${unreadCount} unread notifications`}
        >
          <FaBell className="w-5 h-5" />
          
          {/* Unread count badge */}
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
          
          {/* Connection status indicator */}
          <div className={`
            absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white
            ${isConnected ? 'bg-green-500' : 'bg-red-500'}
          `} />
        </button>

        {/* Loading indicator */}
        {isLoading && (
          <div className="absolute top-0 right-0 p-2">
            <FaSpinner className="w-3 h-3 animate-spin text-blue-500" />
          </div>
        )}
      </div>

      {/* Notification Sidebar */}
      <NotificationSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        notifications={notifications}
        onMarkAsRead={markAsRead}
        onMarkAllAsRead={markAllAsRead}
        onDelete={deleteNotification}
        unreadCount={unreadCount}
      />
    </>
  );
}
