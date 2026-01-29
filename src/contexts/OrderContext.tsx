import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Order, PMDeclineReason } from '../types/core'; // UNIFIED TYPE
import { usePMSLAMonitor } from '../hooks/usePMSLAMonitor';
import { handlePMAcceptance, handlePMDecline, handlePMOfferExpiry } from '../services/pmAutoReassignService';
import { mockTalents } from '../data/mockTalents';
import { saveOrder as saveOrderToSupabase, loadOrders as loadOrdersFromSupabase, updateOrder as updateOrderInSupabase, deleteOrder as deleteOrderFromSupabase } from '../services/supabase/orderService'; // NEW: Supabase integration

type OrderContextType = {
  orders: Order[];
  addOrder: (order: Order) => void;
  updateOrder: (orderOrId: Order | string, updates?: Partial<Order>) => void;
  deleteOrder: (orderId: string) => void;
  getOrderById: (orderId: string) => Order | undefined;
  getOrdersByClient: (clientId: string) => Order[];
  getOrdersByTalent: (talentId: string) => Order[];
  resetToMockData: () => void;
  // PM Acceptance Flow
  acceptPMOffer: (orderId: string) => Promise<boolean>;
  declinePMOffer: (orderId: string, reason: PMDeclineReason, reasonText?: string, suggestion?: string) => Promise<boolean>;
};

const OrderContext = createContext<OrderContextType | undefined>(undefined);

type OrderProviderProps = {
  children: ReactNode;
};

const STORAGE_KEY = 'hitro_orders_v2'; // Changed to v2 to reset old mock data

// Helper functions for localStorage
const loadOrdersFromStorage = (): Order[] | null => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      console.log('💾 Loaded orders from localStorage:', parsed.length);
      return parsed;
    }
  } catch (error) {
    console.error('❌ Error loading orders from localStorage:', error);
  }
  return null;
};

const saveOrdersToStorage = (orders: Order[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    console.log('💾 Saved orders to localStorage:', orders.length);
  } catch (error) {
    console.error('❌ Error saving orders to localStorage:', error);
  }
};

export function OrderProvider({ children }: OrderProviderProps) {
  // Initialize from localStorage or start with empty array (no mock orders)
  const [orders, setOrders] = useState<Order[]>(() => {
    const stored = loadOrdersFromStorage();
    if (stored && stored.length > 0) {
      console.log('🔵 OrderContext: Initialized from localStorage with', stored.length, 'orders');
      return stored;
    }
    
    // DEV MODE: Create a test order for client1 if none exists
    if (import.meta.env.DEV) {
      console.log('🔵 OrderContext: DEV MODE - Creating test order for client1');
      const testOrder: Order = {
        id: 'o1737888000000',
        tenantId: 'client1',
        ownerUserId: 'client1',
        createdBy: 'client1',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        clientId: 'client1',
        clientName: 'Kamil Tarnowski',
        packageId: 'p_explainer_90s',
        packageName: 'Explainer Video 90s',
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        timeSlot: 'morning',
        locationId: null,
        locationName: 'Remote',
        selectedStyle: 'Modern',
        selectedVibe: 'Professional',
        functionality: ['Explainer', 'Product Demo'],
        status: 'pending',
        paymentStatus: 'PAID',
        paymentMethod: 'card',
        canCancelWithoutCost: false,
        assignedTalentId: null,
        assignedTalentName: null,
        totalPrice: 10455,
        currency: 'PLN',
        netPrice: 8500,
        vatAmount: 1955,
        vatRate: 23,
        notes: 'Testowe zamówienie dla prezentacji systemu',
        packageType: 'custom',
        tasks: [],
        isRushProject: false,
        requiresAdminReview: false,
        schedulingWarnings: [],
        projectGoal: 'Wyjaśnienie działania produktu dla potencjalnych klientów',
        targetAudience: 'B2B SaaS founders i marketing managers',
        productDescription: 'Platforma do zarządzania projektami',
        brief: {
          projectGoal: 'Wyjaśnienie działania produktu dla potencjalnych klientów',
          targetAudience: 'B2B SaaS founders i marketing managers',
          keyMessages: ['Prostota użycia', 'Oszczędność czasu', 'Lepsza współpraca zespołowa'],
          visualStyle: 'Minimalistyczny, nowoczesny',
          formatSpecs: {
            duration: '90 sekund',
            aspectRatio: '16:9',
            resolution: '1080p',
          },
          distributionChannels: ['Website', 'LinkedIn', 'YouTube'],
          clientNotes: 'Chcemy coś w stylu Asana czy Monday.com',
          completenessScore: 85,
          lastEditedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          lastEditedBy: 'client1',
          needsConsultation: false,
        },
        productionManagerId: 'pm1',
        productionManagerType: 'TALENT',
        productionManagerName: 'Piotr Kowalczyk',
        productionManagerAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=PiotrK',
        productionManagerRole: 'Production Manager',
        productionManagerAssignedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        productionManagerAssignmentStatus: 'ASSIGNED',
      };
      saveOrdersToStorage([testOrder]);
      return [testOrder];
    }
    
    console.log('🔵 OrderContext: Initialized with empty orders array - ready for real data!');
    return []; // Start with empty array - user creates real orders
  });

  // Persist to localStorage whenever orders change
  useEffect(() => {
    saveOrdersToStorage(orders);
  }, [orders]);

  const addOrder = (order: Order) => {
    console.log('🔵 OrderContext: Adding new order', { id: order.id, packageName: order.packageName });
    setOrders(prev => {
      const updated = [order, ...prev];
      console.log('🔵 OrderContext: Total orders after add:', updated.length);
      
      // Save to Supabase in background (skip if using mock users in dev mode)
      const isMockUser = currentUser && !currentUser.id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
      if (!isMockUser) {
        saveOrderToSupabase(order).then(result => {
          if (result.success) {
            console.log('✅ OrderContext: Order saved to Supabase');
          } else {
            console.error('❌ OrderContext: Failed to save order to Supabase:', result.error);
          }
        });
      } else {
        console.log('⏭️  OrderContext: Skipping Supabase save (using mock user in dev mode)');
      }
      
      return updated;
    });
  };

  const updateOrder = (orderOrId: Order | string, updates?: Partial<Order>) => {
    const isMockUser = currentUser && !currentUser.id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
    console.log('🔵 OrderContext: Updating order', { orderOrId, updates });
    setOrders(prev => {
      let updated;
      let orderId: string;
      
      if (typeof orderOrId === 'string') {
        // Old signature: (orderId, updates)
        orderId = orderOrId;
        updated = prev.map(order => 
          order.id === orderOrId ? { ...order, ...updates } : order
        );
        
        // Update in Supabase (skip if using mock users in dev mode)
        if (updates && !isMockUser) {
          updateOrderInSupabase(orderId, updates).then(result => {
            if (result.success) {
              console.log('✅ OrderContext: Order updated in Supabase');
            } else {
              console.error('❌ OrderContext: Failed to update order in Supabase:', result.error);
            }
          });
        } else if (updates && isMockUser) {
          console.log('⏭️  OrderContext: Skipping Supabase update (using mock user in dev mode)');
        }
      } else {
        // New signature: (updatedOrder)
        orderId = orderOrId.id;
        updated = prev.map(order => 
          order.id === orderOrId.id ? orderOrId : order
        );
        
        // Save full order to Supabase (skip if using mock users in dev mode)
        if (!isMockUser) {
          saveOrderToSupabase(orderOrId).then(result => {
            if (result.success) {
              console.log('✅ OrderContext: Order saved to Supabase');
            } else {
              console.error('❌ OrderContext: Failed to save order to Supabase:', result.error);
            }
          });
        } else {
          console.log('⏭️  OrderContext: Skipping Supabase save (using mock user in dev mode)');
        }
      }
      
      console.log('🔵 OrderContext: Updated orders:', updated.find(o => o.id === orderId));
      return updated;
    });
  };

  const deleteOrder = (orderId: string) => {
    console.log('🔵 OrderContext: Deleting order', { orderId });
    setOrders(prev => prev.filter(order => order.id !== orderId));
    
    // Delete from Supabase in background (skip if using mock order in dev mode)
    const isMockOrder = !orderId.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
    if (!isMockOrder) {
      deleteOrderFromSupabase(orderId).then(result => {
        if (result.success) {
          console.log('✅ OrderContext: Order deleted from Supabase');
        } else {
          console.error('❌ OrderContext: Failed to delete order from Supabase:', result.error);
        }
      });
    } else {
      console.log('⏭️  OrderContext: Skipping Supabase delete (using mock order in dev mode)');
    }
  };

  const getOrderById = (orderId: string) => {
    return orders.find(order => order.id === orderId);
  };

  const getOrdersByClient = (clientId: string) => {
    const clientOrders = orders.filter(order => order.clientId === clientId);
    console.log('🔵 OrderContext: Getting orders for client', { clientId, count: clientOrders.length });
    return clientOrders;
  };

  const getOrdersByTalent = (talentId: string) => {
    // NEW UNIFIED MODEL: Check if talent is assigned to project
    return orders.filter(order => {
      // Check if talent is in order.talents array
      if (order.talents && order.talents.length > 0) {
        return order.talents.some(talent => talent.userId === talentId);
      }
      
      // Check if talent has tasks assigned
      if (order.tasks && order.tasks.length > 0) {
        return order.tasks.some(task => task.ownerUserId === talentId);
      }
      
      return false;
    });
  };

  const resetToMockData = () => {
    console.log('🔵 OrderContext: Resetting to empty orders - no mock data');
    setOrders([]);
  };

  // PM Acceptance Flow
  const acceptPMOffer = async (orderId: string): Promise<boolean> => {
    const order = getOrderById(orderId);
    if (!order) {
      console.error('🔵 OrderContext: Order not found for PM acceptance', { orderId });
      return false;
    }
    
    try {
      // Handle acceptance (updates order status + history)
      const updatedOrder = handlePMAcceptance(order);
      
      // Update in state
      updateOrder(updatedOrder);
      
      console.log('✅ OrderContext: PM offer accepted', { orderId, pm: order.productionManagerName });
      return true;
    } catch (error) {
      console.error('❌ OrderContext: Error accepting PM offer', error);
      return false;
    }
  };

  const declinePMOffer = async (orderId: string, reason: PMDeclineReason, reasonText?: string, suggestion?: string): Promise<boolean> => {
    const order = getOrderById(orderId);
    if (!order) {
      console.error('🔵 OrderContext: Order not found for PM decline', { orderId });
      return false;
    }
    
    try {
      // Handle decline + auto-reassign
      const result = await handlePMDecline(
        order,
        mockTalents, // TODO: Get from TalentContext
        reason,
        reasonText,
        suggestion
      );
      
      if (result.success && result.order) {
        // Update with reassigned PM
        updateOrder(result.order);
        console.log('✅ OrderContext: PM offer declined and reassigned', { 
          orderId, 
          nextPM: result.nextPM?.name,
          requiresAdminIntervention: result.requiresAdminIntervention 
        });
        return true;
      } else if (result.requiresAdminIntervention) {
        // Escalated to admin
        console.log('🚨 OrderContext: PM offer declined - escalated to admin', { orderId });
        if (result.order) {
          updateOrder(result.order);
        }
        return true; // Still success from PM's perspective
      }
      
      return false;
    } catch (error) {
      console.error('❌ OrderContext: Error declining PM offer', error);
      return false;
    }
  };
  
  // PM SLA Monitor - handle expired offers
  const handleOfferExpired = async (orderId: string) => {
    const order = getOrderById(orderId);
    if (!order) {
      console.error('🔵 OrderContext: Order not found for PM expiry', { orderId });
      return;
    }
    
    try {
      console.log('⏰ OrderContext: PM offer expired, auto-reassigning...', { orderId });
      
      const result = await handlePMOfferExpiry(
        order,
        mockTalents // TODO: Get from TalentContext
      );
      
      if (result.success && result.order) {
        updateOrder(result.order);
        console.log('✅ OrderContext: PM offer expired and reassigned', { 
          orderId, 
          nextPM: result.nextPM?.name 
        });
      } else if (result.requiresAdminIntervention) {
        console.log('🚨 OrderContext: PM offer expired - escalated to admin', { orderId });
        if (result.order) {
          updateOrder(result.order);
        }
      }
    } catch (error) {
      console.error('❌ OrderContext: Error handling PM expiry', error);
    }
  };
  
  // Initialize SLA monitor
  usePMSLAMonitor({
    orders,
    onOfferExpired: handleOfferExpired,
    enabled: true
  });

  return (
    <OrderContext.Provider
      value={{
        orders,
        addOrder,
        updateOrder,
        deleteOrder,
        getOrderById,
        getOrdersByClient,
        getOrdersByTalent,
        resetToMockData,
        // PM Acceptance Flow
        acceptPMOffer,
        declinePMOffer,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
}