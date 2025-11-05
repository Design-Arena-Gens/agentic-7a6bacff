'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Star, Calendar, Tag, Search, Sparkles } from 'lucide-react';

interface Inspiration {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  isFavorite: boolean;
  category: string;
}

export default function Home() {
  const [inspirations, setInspirations] = useState<Inspiration[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    tags: '',
    category: 'idea'
  });

  const categories = ['idea', 'quote', 'concept', 'design', 'research', 'other'];

  useEffect(() => {
    const saved = localStorage.getItem('ai-inspirations');
    if (saved) {
      setInspirations(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('ai-inspirations', JSON.stringify(inspirations));
  }, [inspirations]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingId) {
      setInspirations(inspirations.map(item =>
        item.id === editingId
          ? {
              ...item,
              title: formData.title,
              content: formData.content,
              tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
              category: formData.category
            }
          : item
      ));
      setEditingId(null);
    } else {
      const newInspiration: Inspiration = {
        id: Date.now().toString(),
        title: formData.title,
        content: formData.content,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        category: formData.category,
        createdAt: new Date().toISOString(),
        isFavorite: false
      };
      setInspirations([newInspiration, ...inspirations]);
    }

    setFormData({ title: '', content: '', tags: '', category: 'idea' });
    setIsModalOpen(false);
  };

  const handleEdit = (inspiration: Inspiration) => {
    setFormData({
      title: inspiration.title,
      content: inspiration.content,
      tags: inspiration.tags.join(', '),
      category: inspiration.category
    });
    setEditingId(inspiration.id);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    setInspirations(inspirations.filter(item => item.id !== id));
  };

  const toggleFavorite = (id: string) => {
    setInspirations(inspirations.map(item =>
      item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
    ));
  };

  const filteredInspirations = inspirations.filter(item => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-8 h-8 text-purple-600" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              AI 灵感收集
            </h1>
          </div>
          <p className="text-gray-600 ml-11">收集和管理你的AI创意灵感</p>
        </div>

        {/* Search and Filter Bar */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="搜索灵感..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="all">全部分类</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <button
            onClick={() => {
              setIsModalOpen(true);
              setEditingId(null);
              setFormData({ title: '', content: '', tags: '', category: 'idea' });
            }}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:shadow-lg transition-all"
          >
            <Plus className="w-5 h-5" />
            新增灵感
          </button>
        </div>

        {/* Inspirations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredInspirations.map((inspiration) => (
            <div
              key={inspiration.id}
              className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all p-6 border border-gray-100"
            >
              <div className="flex items-start justify-between mb-3">
                <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                  {inspiration.category}
                </span>
                <button
                  onClick={() => toggleFavorite(inspiration.id)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`w-5 h-5 ${
                      inspiration.isFavorite
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              </div>

              <h3 className="text-xl font-bold text-gray-800 mb-2">
                {inspiration.title}
              </h3>

              <p className="text-gray-600 mb-4 line-clamp-3">
                {inspiration.content}
              </p>

              {inspiration.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {inspiration.tags.map((tag, index) => (
                    <span
                      key={index}
                      className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs"
                    >
                      <Tag className="w-3 h-3" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {new Date(inspiration.createdAt).toLocaleDateString('zh-CN')}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(inspiration)}
                  className="flex-1 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors font-medium"
                >
                  编辑
                </button>
                <button
                  onClick={() => handleDelete(inspiration.id)}
                  className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredInspirations.length === 0 && (
          <div className="text-center py-16">
            <Sparkles className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">
              {searchQuery || selectedCategory !== 'all'
                ? '没有找到匹配的灵感'
                : '开始收集你的第一个灵感吧！'}
            </p>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-8 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">
              {editingId ? '编辑灵感' : '新增灵感'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  标题
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="输入灵感标题..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  分类
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  内容
                </label>
                <textarea
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent min-h-[150px]"
                  placeholder="描述你的灵感..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  标签 (用逗号分隔)
                </label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="例如: AI, 机器学习, 创意"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:shadow-lg transition-all font-medium"
                >
                  {editingId ? '更新' : '保存'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setEditingId(null);
                    setFormData({ title: '', content: '', tags: '', category: 'idea' });
                  }}
                  className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-medium"
                >
                  取消
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
