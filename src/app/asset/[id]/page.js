"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { db } from "@/lib/db";
import TradingChart from "@/components/TradingChart";
import { 
  ThumbsUp, 
  ThumbsDown, 
  MessageSquare, 
  User, 
  ArrowLeft,
  Calendar,
  Tag,
  LineChart,
  Award
} from "lucide-react";

export default function AssetDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id;

  const [asset, setAsset] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [username, setUsername] = useState("");
  const [commentText, setCommentText] = useState("");
  const [voteSelection, setVoteSelection] = useState("up"); // 'up' | 'down' | 'none'
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    async function loadAssetData() {
      if (!id) return;
      try {
        setLoading(true);
        const data = await db.getAssetById(id);
        if (!data) {
          // Fallback if not found
          setAsset(null);
          return;
        }
        setAsset(data);
        
        const comms = await db.getCommentsByAssetId(id);
        setComments(comms);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadAssetData();
  }, [id]);

  const handleVoteAndCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) {
      alert("กรุณากรอกข้อความแสดงความคิดเห็น (Comment)");
      return;
    }

    try {
      const response = await db.addVoteAndComment(
        id,
        voteSelection,
        username.trim() || "Anonymous",
        commentText.trim()
      );

      // Update states
      if (response.asset) {
        setAsset(response.asset);
      }
      
      const updatedComms = await db.getCommentsByAssetId(id);
      setComments(updatedComms);

      setCommentText("");
      setUsername("");
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 3000);
    } catch (err) {
      console.error(err);
      alert("Failed to submit feedback.");
    }
  };

  const getAssetTypeLabel = (type) => {
    switch (type) {
      case 'lottery': return 'สลากกินแบ่งรัฐบาล';
      case 'phone': return 'เบอร์โทรศัพท์มงคล';
      case 'plate': return 'ทะเบียนรถยนต์ประมูล';
      default: return 'สินทรัพย์ความเชื่อ';
    }
  };

  if (loading) {
    return (
      <div className="text-center py-20 font-mono text-slate-500 text-sm">
        <span className="inline-block animate-spin mr-2">⚙</span> Loading asset terminal feed...
      </div>
    );
  }

  if (!asset) {
    return (
      <div className="text-center py-20 font-mono space-y-4">
        <h2 className="text-xl font-bold text-slate-200">Asset Not Found</h2>
        <p className="text-slate-500 text-sm">ไม่พบข้อมูลทะเบียนหมายเลขดังกล่าวในระบบสารสนเทศ</p>
        <button 
          onClick={() => router.push("/")}
          className="bg-gold-primary text-black px-4 py-2 rounded font-bold text-xs"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-mono">
      {/* 1. Detail Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-panel-border/50">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => router.push("/")}
            className="p-2 bg-panel-bg border border-panel-border hover:border-slate-500 rounded text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-extrabold font-sans text-white tracking-tight leading-none">
                {asset.serial}
              </h1>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border capitalize ${
                asset.status === 'in_custody' 
                  ? 'bg-gold-dark/40 text-gold-accent border-gold-primary/30'
                  : asset.status === 'sold'
                  ? 'bg-slate-800 text-slate-400 border-slate-700'
                  : 'bg-bull-dark/40 text-bull-primary border-bull-primary/30'
              }`}>
                {asset.status.replace("_", " ")}
              </span>
            </div>
            <p className="text-slate-400 text-xs mt-1">
              {getAssetTypeLabel(asset.type)} | ID: {asset.id}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6 bg-panel-bg border border-panel-border px-5 py-3 rounded-lg">
          <div className="text-right">
            <span className="text-[10px] text-slate-500 uppercase block">Ask Price</span>
            <span className="text-gold-accent text-xl font-bold font-sans">฿{asset.price.toLocaleString()}</span>
          </div>
          <div className="h-8 w-px bg-panel-border"></div>
          <div className="text-right">
            <span className="text-[10px] text-slate-500 uppercase block">Sentiment</span>
            <span className={`text-xl font-bold font-sans ${asset.sentiment_score >= 80 ? 'text-bull-primary' : 'text-slate-300'}`}>
              {asset.sentiment_score}%
            </span>
          </div>
        </div>
      </div>

      {/* 2. Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Columns: Visualizations & Meta Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Interactive Chart */}
          <TradingChart 
            assetId={asset.id} 
            basePrice={asset.price} 
            baseSentiment={parseFloat(asset.sentiment_score)} 
          />

          {/* Description & Metaphysics metadata */}
          <div className="bg-panel-bg border border-panel-border rounded-lg p-5 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5 border-b border-panel-border pb-3">
              <Award className="h-4 w-4 text-gold-accent" />
              Metaphysical Valuation Report
            </h2>

            <div className="text-xs space-y-4 leading-relaxed">
              <div>
                <span className="text-slate-500 block uppercase mb-1">Spiritual Meaning (คำทำนายและพุทธคุณ)</span>
                <p className="text-slate-300 bg-[#05070f] border border-panel-border/60 p-3 rounded">
                  {asset.description || "ยังไม่มีข้อมูลคำอธิบายความหมายมงคลสำหรับหมายเลขนี้ในระบบ"}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-500 block uppercase mb-1">Belief Tags (คุณลักษณะ)</span>
                  <div className="flex flex-wrap gap-1.5">
                    {asset.tags.map((tag, i) => (
                      <span key={i} className="bg-panel-header border border-panel-border text-slate-300 px-2.5 py-1 rounded-md text-[10px] flex items-center gap-1">
                        <Tag className="h-3 w-3 text-gold-accent" /> {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-slate-500 block uppercase mb-1">Statistical Indices</span>
                  <div className="space-y-2 bg-[#05070f] border border-panel-border/60 p-3 rounded">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Popularity Index:</span>
                      <span className="text-white font-bold">{asset.popularity_index} / 100</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Base Rating:</span>
                      <span className="text-gold-accent font-bold">Fintech Grade A</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Social Engine (Voting & Comments) */}
        <div className="space-y-6">
          <div className="bg-panel-bg border border-panel-border rounded-lg p-5 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5 border-b border-panel-border pb-3">
              <MessageSquare className="h-4.5 w-4.5 text-bull-primary" />
              Social Sentiment Engine
            </h2>

            <p className="text-[10px] text-slate-500 leading-relaxed">
              ร่วมโหวตประเมินความเชื่อเพื่อสร้างฉันทามติทางราคา (Social Consensus) ทุกคะแนนโหวตจะถูกนำไปคำนวณดัชนีชี้วัดโดยตรง
            </p>

            {submitSuccess && (
              <div className="bg-bull-dark/20 border border-bull-primary/50 text-bull-accent p-3 rounded text-[10px] text-center">
                บันทึกคะแนนและคำแนะนำความเชื่อเข้าสู่ระบบสำเร็จ!
              </div>
            )}

            <form onSubmit={handleVoteAndCommentSubmit} className="space-y-4 text-xs">
              
              {/* Voting buttons */}
              <div className="space-y-1">
                <label className="block text-slate-400 uppercase tracking-wider">Cast Sentiment Vote</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setVoteSelection("up")}
                    className={`py-2 px-4 rounded border transition-colors flex items-center justify-center gap-2 font-bold ${
                      voteSelection === 'up'
                        ? 'bg-[#102d24] text-bull-accent border-bull-primary'
                        : 'bg-[#05070f] border-panel-border text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <ThumbsUp className="h-4 w-4" /> Bullish (หนุนดวง)
                  </button>
                  <button
                    type="button"
                    onClick={() => setVoteSelection("down")}
                    className={`py-2 px-4 rounded border transition-colors flex items-center justify-center gap-2 font-bold ${
                      voteSelection === 'down'
                        ? 'bg-[#2f1414] text-bear-accent border-bear-primary'
                        : 'bg-[#05070f] border-panel-border text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <ThumbsDown className="h-4 w-4" /> Bearish (อับโชค)
                  </button>
                </div>
              </div>

              {/* Comment inputs */}
              <div className="space-y-1">
                <label className="block text-slate-400 uppercase tracking-wider">User Identity (ชื่อผู้ส่งประเมิน)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none text-slate-500">
                    <User className="h-3.5 w-3.5" />
                  </span>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Anonymous (นิรนาม)"
                    className="w-full bg-[#05070f] border border-panel-border rounded py-2 pl-9 pr-3 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-gold-primary"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-400 uppercase tracking-wider">Spiritual Rationale (เหตุผลสนับสนุนความศักดิ์สิทธิ์)</label>
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="เขียนเหตุผลสนับสนุน หรือความเห็นเกี่ยวกับเลข เช่น ซินแสสำนักนี้เคยกวาดลอตเตอรี่ไปหลายล้าน..."
                  rows="3"
                  className="w-full bg-[#05070f] border border-panel-border rounded p-2 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-gold-primary"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full bg-gold-primary hover:bg-amber-600 text-black py-2.5 rounded font-bold uppercase tracking-wider transition-colors"
              >
                Submit Vote & Comment
              </button>
            </form>

            {/* Comments list */}
            <div className="border-t border-panel-border/40 pt-4 space-y-3">
              <span className="text-slate-500 uppercase text-[10px] tracking-wider block">Opinion Stream ({comments.length})</span>
              
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                {comments.length === 0 ? (
                  <div className="text-center py-6 text-slate-500 text-[10px]">
                    No opinions recorded yet. Be the first to analyze!
                  </div>
                ) : (
                  comments.map((comment) => (
                    <div 
                      key={comment.id} 
                      className="bg-[#05070f] border border-panel-border p-3 rounded space-y-1.5"
                    >
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="font-bold text-slate-300">{comment.username}</span>
                        <span className="text-slate-600">{new Date(comment.created_at).toLocaleDateString()}</span>
                      </div>
                      <p className="text-slate-200 text-xs leading-relaxed">{comment.comment}</p>
                      
                      {comment.vote_type !== 'none' && (
                        <div className="pt-1 flex items-center">
                          <span className={`inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded ${
                            comment.vote_type === 'up'
                              ? 'bg-bull-dark/30 text-bull-primary border border-bull-primary/20'
                              : 'bg-bear-dark/30 text-bear-primary border border-bear-primary/20'
                          }`}>
                            {comment.vote_type === 'up' ? <ThumbsUp className="h-2.5 w-2.5" /> : <ThumbsDown className="h-2.5 w-2.5" />}
                            {comment.vote_type === 'up' ? 'Bullish Sentiment' : 'Bearish Sentiment'}
                          </span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
