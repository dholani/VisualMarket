import { 
  User, InsertUser, 
  Product, InsertProduct, 
  SearchHistory, InsertSearchHistory,
  Category, InsertCategory,
  AffiliateSetting, InsertAffiliateSetting
} from "@shared/schema";

// Storage interface with all required CRUD operations
export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Product operations
  getProduct(id: number): Promise<Product | undefined>;
  getProducts(limit?: number): Promise<Product[]>;
  getProductsByCategory(category: string, limit?: number): Promise<Product[]>;
  searchProductsByText(query: string, limit?: number): Promise<Product[]>;
  searchProductsByImage(featureVector: any, limit?: number): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  
  // Search history operations
  getSearchHistory(userId?: number, limit?: number): Promise<SearchHistory[]>;
  createSearchHistory(searchHistory: InsertSearchHistory): Promise<SearchHistory>;
  clearSearchHistory(userId: number): Promise<void>;
  
  // Category operations
  getCategories(): Promise<Category[]>;
  getCategoryByName(name: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: number, category: Partial<InsertCategory>): Promise<Category>;
  
  // Affiliate settings operations
  getAffiliateSettings(): Promise<AffiliateSetting[]>;
  getAffiliateSettingByName(name: string): Promise<AffiliateSetting | undefined>;
  createAffiliateSetting(setting: InsertAffiliateSetting): Promise<AffiliateSetting>;
  updateAffiliateSetting(id: number, setting: Partial<InsertAffiliateSetting>): Promise<AffiliateSetting>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private products: Map<number, Product>;
  private searchHistories: Map<number, SearchHistory>;
  private categories: Map<number, Category>;
  private affiliateSettings: Map<number, AffiliateSetting>;
  
  private userIdCounter: number;
  private productIdCounter: number;
  private searchHistoryIdCounter: number;
  private categoryIdCounter: number;
  private affiliateSettingIdCounter: number;

  constructor() {
    this.users = new Map();
    this.products = new Map();
    this.searchHistories = new Map();
    this.categories = new Map();
    this.affiliateSettings = new Map();
    
    this.userIdCounter = 1;
    this.productIdCounter = 1;
    this.searchHistoryIdCounter = 1;
    this.categoryIdCounter = 1;
    this.affiliateSettingIdCounter = 1;
    
    // Initialize with default categories
    this.initializeDefaultData();
  }

  private initializeDefaultData(): void {
    // Add default categories
    const defaultCategories: InsertCategory[] = [
      { name: "Electronics", icon: "devices", active: true },
      { name: "Fashion", icon: "checkroom", active: true },
      { name: "Home", icon: "home", active: true },
      { name: "Sports", icon: "sports_basketball", active: true },
      { name: "Toys", icon: "toys", active: true },
      { name: "Books", icon: "book", active: true },
      { name: "Beauty", icon: "spa", active: true }
    ];
    
    defaultCategories.forEach(category => this.createCategory(category));
    
    // Add default affiliate settings from .env
    const defaultAffiliateSettings: InsertAffiliateSetting[] = [
      { 
        name: "Amazon", 
        affiliateTag: process.env.AMAZON_AFFILIATE_TAG || "bestcollec00b-20", 
        active: true 
      },
      { 
        name: "Admitad", 
        apiKey: process.env.ADMITAD_AUTH_HEADER || "Basic b2ZvUU96T2tGcUFOUDQxZWY3OXlDa29DSTFBYXlrOk14aEdFUWp3cVRDYjZrQTRzeXBpTTB0WUFVR0VyYw==", 
        active: true 
      },
      { 
        name: "Impact", 
        accountId: process.env.IMPACT_ACCOUNT_SID || "IRhWuVCtRx6j4647173VwyS9Ywbxgw7WA1",
        secret: process.env.IMPACT_AUTH_TOKEN || "nnyNVxsKYTNt_GGsAhQ45UpikU~iNEBy",
        affiliateTag: process.env.IMPACT_PARTNER_ID || "4647173",
        active: true 
      }
    ];
    
    defaultAffiliateSettings.forEach(setting => this.createAffiliateSetting(setting));
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userIdCounter++;
    const timestamp = new Date();
    const user: User = { ...insertUser, id, createdAt: timestamp };
    this.users.set(id, user);
    return user;
  }

  // Product methods
  async getProduct(id: number): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async getProducts(limit: number = 20): Promise<Product[]> {
    return Array.from(this.products.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async getProductsByCategory(category: string, limit: number = 20): Promise<Product[]> {
    return Array.from(this.products.values())
      .filter(product => product.category === category)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async searchProductsByText(query: string, limit: number = 20): Promise<Product[]> {
    const lowerCaseQuery = query.toLowerCase();
    return Array.from(this.products.values())
      .filter(product => 
        product.title.toLowerCase().includes(lowerCaseQuery) || 
        (product.description && product.description.toLowerCase().includes(lowerCaseQuery))
      )
      .slice(0, limit);
  }

  async searchProductsByImage(featureVector: any, limit: number = 20): Promise<Product[]> {
    // In a real implementation this would use the feature vector to find similar products
    // For now, we'll just return all products
    return this.getProducts(limit);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = this.productIdCounter++;
    const timestamp = new Date();
    const product: Product = { ...insertProduct, id, createdAt: timestamp };
    this.products.set(id, product);
    return product;
  }

  // Search history methods
  async getSearchHistory(userId?: number, limit: number = 20): Promise<SearchHistory[]> {
    let histories = Array.from(this.searchHistories.values());
    
    if (userId) {
      histories = histories.filter(history => history.userId === userId);
    }
    
    return histories
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  async createSearchHistory(insertSearchHistory: InsertSearchHistory): Promise<SearchHistory> {
    const id = this.searchHistoryIdCounter++;
    const timestamp = new Date();
    const searchHistory: SearchHistory = { ...insertSearchHistory, id, timestamp };
    this.searchHistories.set(id, searchHistory);
    return searchHistory;
  }

  async clearSearchHistory(userId: number): Promise<void> {
    // Get all IDs of search history entries for this user
    const idsToRemove = Array.from(this.searchHistories.entries())
      .filter(([_, history]) => history.userId === userId)
      .map(([id, _]) => id);
      
    // Remove each entry
    idsToRemove.forEach(id => this.searchHistories.delete(id));
  }

  // Category methods
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values())
      .filter(category => category.active);
  }

  async getCategoryByName(name: string): Promise<Category | undefined> {
    return Array.from(this.categories.values())
      .find(category => category.name.toLowerCase() === name.toLowerCase());
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = this.categoryIdCounter++;
    const category: Category = { ...insertCategory, id };
    this.categories.set(id, category);
    return category;
  }

  async updateCategory(id: number, categoryUpdate: Partial<InsertCategory>): Promise<Category> {
    const category = this.categories.get(id);
    if (!category) {
      throw new Error(`Category with ID ${id} not found`);
    }
    
    const updatedCategory = { ...category, ...categoryUpdate };
    this.categories.set(id, updatedCategory);
    return updatedCategory;
  }

  // Affiliate settings methods
  async getAffiliateSettings(): Promise<AffiliateSetting[]> {
    return Array.from(this.affiliateSettings.values());
  }

  async getAffiliateSettingByName(name: string): Promise<AffiliateSetting | undefined> {
    return Array.from(this.affiliateSettings.values())
      .find(setting => setting.name.toLowerCase() === name.toLowerCase());
  }

  async createAffiliateSetting(insertSetting: InsertAffiliateSetting): Promise<AffiliateSetting> {
    const id = this.affiliateSettingIdCounter++;
    const setting: AffiliateSetting = { ...insertSetting, id };
    this.affiliateSettings.set(id, setting);
    return setting;
  }

  async updateAffiliateSetting(id: number, settingUpdate: Partial<InsertAffiliateSetting>): Promise<AffiliateSetting> {
    const setting = this.affiliateSettings.get(id);
    if (!setting) {
      throw new Error(`Affiliate setting with ID ${id} not found`);
    }
    
    const updatedSetting = { ...setting, ...settingUpdate };
    this.affiliateSettings.set(id, updatedSetting);
    return updatedSetting;
  }
}

export const storage = new MemStorage();
