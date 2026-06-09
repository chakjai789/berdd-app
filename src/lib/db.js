// ----------------------------------------------------
// 1. Supabase Client Configuration
// ----------------------------------------------------
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Toggle this flag or add env variables to use Live Supabase.
// Supabase is imported lazily so the local mock mode does not ship/load the
// auth bundle in the browser.
const IS_LIVE_DB = !!(supabaseUrl && supabaseAnonKey);
let supabaseClientPromise = null;

const getSupabase = async () => {
  if (!IS_LIVE_DB) return null;
  if (!supabaseClientPromise) {
    supabaseClientPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(supabaseUrl, supabaseAnonKey)
    );
  }
  return supabaseClientPromise;
};

// ----------------------------------------------------
// 2. Initial Mock / Seed Data
// ----------------------------------------------------
const SEED_ASSETS = [
  {
    id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    type: "lottery",
    serial: "999999",
    price: 50000,
    status: "in_custody",
    sentiment_score: 92.50,
    popularity_index: 95,
    tags: ["เลขหาม", "พารวย", "มหาโชค"],
    description: "เลขสลากงวดพิเศษ 999999 ตัวแทนแห่งความเจริญก้าวหน้าสูงสุด ความเชื่อด้านความมั่งคั่งอย่างไม่มีที่สิ้นสุด",
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "b2c3d4e5-f6fa-7b8c-9d0e-2f3a4b5c6d7e",
    type: "lottery",
    serial: "123456",
    price: 2500,
    status: "verified",
    sentiment_score: 65.00,
    popularity_index: 70,
    tags: ["เลขเรียง", "เริ่มต้นใหม่"],
    description: "เลขเรียงมงคล 123456 เหมาะกับการเริ่มต้นทำธุรกิจใหม่ ความก้าวหน้าทีละสเต็ป",
    created_at: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "c3d4e5f6-fa7b-8c9d-0e1f-3a4b5c6d7e8f",
    type: "phone",
    serial: "0988888888",
    price: 1250000,
    status: "in_custody",
    sentiment_score: 98.00,
    popularity_index: 99,
    tags: ["เบอร์มังกร", "มหาบารมี", "ค้าขายรุ่งเรือง"],
    description: "สุดยอดเบอร์มังกรทอง 8 แปดตัว ซินแสแนะนำสำหรับเจ้าของธุรกิจร้อยล้าน ดึงดูดทรัพย์สินเงินทองล้นพ้น",
    created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "d4e5f6fa-7b8c-9d0e-1f2a-4b5c6d7e8f9a",
    type: "phone",
    serial: "0817897899",
    price: 150000,
    status: "verified",
    sentiment_score: 85.20,
    popularity_index: 88,
    tags: ["เลขหงส์", "เจรจาค้าขาย", "เมตตามหานิยม"],
    description: "กลุ่มเลขหงส์ 789 เสริมเสน่ห์ด้านการค้าขายและการเจรจาธุรกิจระดับสูง ประสบความสำเร็จในงานต่างประเทศ",
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "e5f6fa7b-8c9d-0e1f-2a3b-5c6d7e8f9a0b",
    type: "plate",
    serial: "3กก 9999",
    price: 2450000,
    status: "in_custody",
    sentiment_score: 95.00,
    popularity_index: 96,
    tags: ["ทะเบียนเทพ", "แคล้วคลาด", "บารมีสะสม"],
    description: "ป้ายทะเบียนทองคำประมูลกรุงเทพมหานคร เลข 9 สี่ตัว เสริมวาสนาบารมี ขับขี่ปลอดภัย แคล้วคลาดพ้นภัย",
    created_at: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "f6fa7b8c-9d0e-1f2a-3b4c-6d7e8f9a0b1c",
    type: "plate",
    serial: "ญญ 8888",
    price: 850000,
    status: "verified",
    sentiment_score: 78.40,
    popularity_index: 80,
    tags: ["อินฟินิตี้", "ค้าขายร่ำรวย"],
    description: "ทะเบียนเลข 8 สี่ตัว สัญลักษณ์แห่งโชคลาภและความยั่งยืนตามหลักศาสตร์ตะวันออก",
    created_at: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const SEED_TRANSACTIONS = [
  {
    id: "t1",
    asset_id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    buyer: "มหาเศรษฐี ใจดี",
    seller: "Hub Operator A",
    price: 45000,
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "t2",
    asset_id: "c3d4e5f6-fa7b-8c9d-0e1f-3a4b5c6d7e8f",
    buyer: "บริษัท พารวย จำกัด",
    seller: "Hub Operator B",
    price: 1200000,
    created_at: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const SEED_COMMENTS = [
  {
    id: "c1",
    asset_id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    vote_type: "up",
    comment: "เลขสวยมากครับ งวดนี้ต้องมาแน่นอน!",
    username: "นักสุ่มเลข66",
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "c2",
    asset_id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    vote_type: "up",
    comment: "เลข 9 หกตัวคือบารมีสูงสุดจริงๆ",
    username: "สิริวรรณ",
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "c3",
    asset_id: "c3d4e5f6-fa7b-8c9d-0e1f-3a4b5c6d7e8f",
    vote_type: "up",
    comment: "เบอร์นี้มูลค่ามีแต่ขึ้น ไม่มีทางลดลง",
    username: "InvestorNo1",
    created_at: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "c4",
    asset_id: "e5f6fa7b-8c9d-0e1f-2a3b-5c6d7e8f9a0b",
    vote_type: "up",
    comment: "อยากได้มาก ทะเบียนประมูล 9999 หายากสุดๆ",
    username: "CarLover",
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  }
];

// Initialize localStorage on Client Side
const getLocalStorageData = (key, seed) => {
  if (typeof window === 'undefined') return seed;
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(seed));
    return seed;
  }
  return JSON.parse(data);
};

const setLocalStorageData = (key, data) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(data));
  }
};

// ----------------------------------------------------
// 3. Database Unified Actions (Live vs. Mock)
// ----------------------------------------------------

export const db = {
  // Fetch all assets
  getAssets: async () => {
    if (IS_LIVE_DB) {
      const supabase = await getSupabase();
      const { data, error } = await supabase
        .from('assets')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    } else {
      return getLocalStorageData('berdd_assets', SEED_ASSETS);
    }
  },

  // Fetch single asset by ID
  getAssetById: async (id) => {
    if (IS_LIVE_DB) {
      const supabase = await getSupabase();
      const { data, error } = await supabase
        .from('assets')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data;
    } else {
      const assets = getLocalStorageData('berdd_assets', SEED_ASSETS);
      return assets.find(a => a.id === id) || null;
    }
  },

  // Register new asset (Hub operator)
  addAsset: async (asset) => {
    const newAsset = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15),
      sentiment_score: 50.00,
      popularity_index: 50,
      status: asset.status || 'verified',
      created_at: new Date().toISOString(),
      ...asset,
      price: parseFloat(asset.price || 0)
    };

    if (IS_LIVE_DB) {
      const supabase = await getSupabase();
      const { data, error } = await supabase
        .from('assets')
        .insert([newAsset])
        .select()
        .single();
      if (error) throw error;
      return data;
    } else {
      const assets = getLocalStorageData('berdd_assets', SEED_ASSETS);
      assets.unshift(newAsset);
      setLocalStorageData('berdd_assets', assets);
      return newAsset;
    }
  },

  // Update status (e.g. verified, custody)
  updateAssetStatus: async (id, status) => {
    if (IS_LIVE_DB) {
      const supabase = await getSupabase();
      const { data, error } = await supabase
        .from('assets')
        .update({ status })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    } else {
      const assets = getLocalStorageData('berdd_assets', SEED_ASSETS);
      const index = assets.findIndex(a => a.id === id);
      if (index !== -1) {
        assets[index].status = status;
        setLocalStorageData('berdd_assets', assets);
        return assets[index];
      }
      return null;
    }
  },

  // Cast vote & write comment (Social Engine)
  addVoteAndComment: async (assetId, voteType, username, commentText) => {
    const newComment = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15),
      asset_id: assetId,
      vote_type: voteType, // 'up', 'down', or 'none'
      comment: commentText,
      username: username || 'Anonymous',
      created_at: new Date().toISOString()
    };

    if (IS_LIVE_DB) {
      const supabase = await getSupabase();
      // 1. Insert comment/vote
      const { data: commentData, error: commentError } = await supabase
        .from('comments_votes')
        .insert([newComment])
        .select()
        .single();
      if (commentError) throw commentError;

      // 2. Fetch all comments for recalculation
      const { data: comments, error: fetchError } = await supabase
        .from('comments_votes')
        .select('vote_type')
        .eq('asset_id', assetId);
      if (fetchError) throw fetchError;

      // 3. Recalculate
      const upvotes = comments.filter(c => c.vote_type === 'up').length;
      const downvotes = comments.filter(c => c.vote_type === 'down').length;
      
      const newSentiment = Math.max(1, Math.min(99, 50 + (upvotes * 5) - (downvotes * 5)));
      const newPopularity = Math.min(100, 50 + comments.length * 5);

      const { data: updatedAsset, error: updateError } = await supabase
        .from('assets')
        .update({ sentiment_score: newSentiment, popularity_index: newPopularity })
        .eq('id', assetId)
        .select()
        .single();

      if (updateError) throw updateError;
      return { comment: commentData, asset: updatedAsset };
    } else {
      // Mock flow
      const comments = getLocalStorageData('berdd_comments', SEED_COMMENTS);
      comments.unshift(newComment);
      setLocalStorageData('berdd_comments', comments);

      // Recalculate asset stats
      const assets = getLocalStorageData('berdd_assets', SEED_ASSETS);
      const assetIndex = assets.findIndex(a => a.id === assetId);
      if (assetIndex !== -1) {
        const assetComments = comments.filter(c => c.asset_id === assetId);
        const upvotes = assetComments.filter(c => c.vote_type === 'up').length;
        const downvotes = assetComments.filter(c => c.vote_type === 'down').length;

        const newSentiment = Math.max(1, Math.min(99, 50 + (upvotes * 5) - (downvotes * 5)));
        const newPopularity = Math.min(100, 50 + assetComments.length * 5);

        assets[assetIndex].sentiment_score = newSentiment;
        assets[assetIndex].popularity_index = newPopularity;
        
        setLocalStorageData('berdd_assets', assets);
        return { comment: newComment, asset: assets[assetIndex] };
      }
      return { comment: newComment, asset: null };
    }
  },

  // Fetch comments for asset
  getCommentsByAssetId: async (assetId) => {
    if (IS_LIVE_DB) {
      const supabase = await getSupabase();
      const { data, error } = await supabase
        .from('comments_votes')
        .select('*')
        .eq('asset_id', assetId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    } else {
      const comments = getLocalStorageData('berdd_comments', SEED_COMMENTS);
      return comments.filter(c => c.asset_id === assetId);
    }
  },

  // Record a Marketplace transaction
  addTransaction: async (assetId, buyer, seller, price) => {
    const newTx = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15),
      asset_id: assetId,
      buyer,
      seller,
      price: parseFloat(price),
      created_at: new Date().toISOString()
    };

    if (IS_LIVE_DB) {
      const supabase = await getSupabase();
      // 1. Insert transaction
      const { data: txData, error: txError } = await supabase
        .from('transactions')
        .insert([newTx])
        .select()
        .single();
      if (txError) throw txError;

      // 2. Mark asset as sold
      const { error: assetError } = await supabase
        .from('assets')
        .update({ status: 'sold' })
        .eq('id', assetId);
      if (assetError) throw assetError;

      return txData;
    } else {
      // Mock flow
      const transactions = getLocalStorageData('berdd_transactions', SEED_TRANSACTIONS);
      transactions.unshift(newTx);
      setLocalStorageData('berdd_transactions', transactions);

      const assets = getLocalStorageData('berdd_assets', SEED_ASSETS);
      const assetIndex = assets.findIndex(a => a.id === assetId);
      if (assetIndex !== -1) {
        assets[assetIndex].status = 'sold';
        setLocalStorageData('berdd_assets', assets);
      }
      return newTx;
    }
  },

  // Get all transactions
  getTransactions: async () => {
    if (IS_LIVE_DB) {
      const supabase = await getSupabase();
      const { data, error } = await supabase
        .from('transactions')
        .select('*, assets(serial, type)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    } else {
      const transactions = getLocalStorageData('berdd_transactions', SEED_TRANSACTIONS);
      const assets = getLocalStorageData('berdd_assets', SEED_ASSETS);
      
      // join operation
      return transactions.map(t => {
        const asset = assets.find(a => a.id === t.asset_id) || {};
        return {
          ...t,
          assets: {
            serial: asset.serial || 'Unknown',
            type: asset.type || 'unknown'
          }
        };
      });
    }
  },

  // ----------------------------------------------------
  // 4. Auth Functions (Member Auth)
  // ----------------------------------------------------

  // Sign up new user
  signUp: async (email, password, displayName) => {
    if (IS_LIVE_DB) {
      const supabase = await getSupabase();
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: displayName }
        }
      });
      if (error) throw error;
      return data;
    } else {
      // Mock: create user in localStorage
      const users = JSON.parse(localStorage.getItem('berdd_users') || '[]');
      const existingUser = users.find(u => u.email === email);
      if (existingUser) {
        throw new Error('User already exists');
      }
      const newUser = {
        id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15),
        email,
        password, // In real app, this should be hashed
        display_name: displayName,
        created_at: new Date().toISOString()
      };
      users.push(newUser);
      localStorage.setItem('berdd_users', JSON.stringify(users));
      // Auto sign in
      localStorage.setItem('berdd_current_user', JSON.stringify(newUser));
      return { user: newUser, session: { user: newUser } };
    }
  },

  // Sign in existing user
  signIn: async (email, password) => {
    if (IS_LIVE_DB) {
      const supabase = await getSupabase();
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      if (error) throw error;
      return data;
    } else {
      // Mock: validate credentials from localStorage
      const users = JSON.parse(localStorage.getItem('berdd_users') || '[]');
      const user = users.find(u => u.email === email && u.password === password);
      if (!user) {
        throw new Error('Invalid email or password');
      }
      localStorage.setItem('berdd_current_user', JSON.stringify(user));
      return { user, session: { user } };
    }
  },

  // Sign out current user
  signOut: async () => {
    if (IS_LIVE_DB) {
      const supabase = await getSupabase();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } else {
      localStorage.removeItem('berdd_current_user');
    }
  },

  // Get current authenticated user
  getCurrentUser: async () => {
    if (IS_LIVE_DB) {
      const supabase = await getSupabase();
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error) throw error;
      if (!user) return null;
      // Fetch profile for display name
      const { data: profile } = await supabase
        .from('profiles')
        .select('display_name')
        .eq('id', user.id)
        .single();
      return {
        id: user.id,
        email: user.email,
        display_name: profile?.display_name || user.email
      };
    } else {
      const userStr = localStorage.getItem('berdd_current_user');
      return userStr ? JSON.parse(userStr) : null;
    }
  },

  // ----------------------------------------------------
  // 5. Member Saved Numbers CRUD
  // ----------------------------------------------------

  // Get all saved numbers for a user
  getMemberNumbers: async (userId) => {
    if (IS_LIVE_DB) {
      const supabase = await getSupabase();
      const { data, error } = await supabase
        .from('member_saved_numbers')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    } else {
      const allNumbers = getLocalStorageData('berdd_member_numbers', []);
      return allNumbers.filter(n => n.user_id === userId);
    }
  },

  // Add a new saved number
  addMemberNumber: async (userId, { type, serial, name, notes, price }) => {
    const newNumber = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15),
      user_id: userId,
      type: type || 'phone',
      serial,
      name: name || '',
      notes: notes || '',
      price: parseFloat(price) || 0,
      created_at: new Date().toISOString()
    };

    if (IS_LIVE_DB) {
      const supabase = await getSupabase();
      const { data, error } = await supabase
        .from('member_saved_numbers')
        .insert([newNumber])
        .select()
        .single();
      if (error) throw error;
      return data;
    } else {
      const allNumbers = getLocalStorageData('berdd_member_numbers', []);
      allNumbers.unshift(newNumber);
      setLocalStorageData('berdd_member_numbers', allNumbers);
      return newNumber;
    }
  },

  // Update a saved number
  updateMemberNumber: async (id, updates) => {
    if (IS_LIVE_DB) {
      const supabase = await getSupabase();
      const { data, error } = await supabase
        .from('member_saved_numbers')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    } else {
      const allNumbers = getLocalStorageData('berdd_member_numbers', []);
      const index = allNumbers.findIndex(n => n.id === id);
      if (index === -1) return null;
      allNumbers[index] = { ...allNumbers[index], ...updates };
      setLocalStorageData('berdd_member_numbers', allNumbers);
      return allNumbers[index];
    }
  },

  // Delete a saved number
  deleteMemberNumber: async (id) => {
    if (IS_LIVE_DB) {
      const supabase = await getSupabase();
      const { error } = await supabase
        .from('member_saved_numbers')
        .delete()
        .eq('id', id);
      if (error) throw error;
    } else {
      const allNumbers = getLocalStorageData('berdd_member_numbers', []);
      const filtered = allNumbers.filter(n => n.id !== id);
      setLocalStorageData('berdd_member_numbers', filtered);
    }
  }
};
