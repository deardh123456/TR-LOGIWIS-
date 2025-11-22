import { GoogleGenAI } from "@google/genai";
import { Inputs, CalculationResult } from "../types";

export const analyzeThroughput = async (inputs: Inputs, results: CalculationResult): Promise<string> => {
  try {
    // Initialize Gemini
    if (!process.env.API_KEY) {
       return "错误：未配置 API 密钥。请检查环境变量。";
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `
      你是一位资深的工业自动化工程师。请根据以下“移栽机（输送机）计算报告”的数据进行简要分析。
      
      **输入参数:**
      - 设备长度 (x1): ${inputs.x1} m
      - 货物长度 (x2): ${inputs.x2} m
      - 托盘输送间隙 (x3): ${inputs.x3} m
      - 输送速度 (vh): ${inputs.vh} m/min (约 ${results.v_ms.toFixed(2)} m/s)
      - 输送加速度 (ay): ${inputs.ay} m/s^2
      - 输送机效率 (η): ${inputs.eta}
      - 动作切换、定位、校验等总延时 (tad): ${results.t_ad} s

      **计算结果:**
      - 设备输送所需时间 (t(x1)): ${results.t_transport.toFixed(3)} s
      - 平均单一作业循环时间 (tm1): ${results.tm1.toFixed(3)} s
      - 输送能力 (n): ${results.n.toFixed(1)} 托盘/小时

      **任务:**
      请提供一份简洁的专业分析（3点）：
      1. **瓶颈识别**: 限制产能的主要因素是什么（是速度、加速度还是固定延时）？
      2. **优化建议**: 提出一个切实可行的参数调整建议，以提高产能。
      3. **效率评价**: 该设备的效率系数 (${inputs.eta}) 设置是否符合行业常规？
      
      请使用中文回答，保持语气专业、客观。
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Optimize for speed
      }
    });

    return response.text || "无法生成分析报告。";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "连接 AI 助手时发生错误。";
  }
};