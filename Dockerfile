# ==============================================
# Dockerfile محسن لمشروع Seeen Beauty
# متعدد المراحل للحصول على أفضل أداء وأمان
# ==============================================

# المرحلة الأولى: تثبيت التبعيات
FROM node:18-alpine AS deps

# إضافة معلومات المشروع
LABEL maintainer="Seeen Beauty Team"
LABEL description="Next.js application for Seeen Beauty e-commerce"
LABEL version="1.0.0"

# تثبيت libc6-compat للتوافق
RUN apk add --no-cache libc6-compat

# تعيين مجلد العمل
WORKDIR /app

# نسخ ملفات package للاستفادة من Docker layer caching
COPY package*.json ./
COPY yarn.lock* ./

# تثبيت التبعيات فقط (production + dev للبناء)
RUN npm ci --only=production --ignore-scripts
RUN npm ci --only=development --ignore-scripts

# ==============================================
# المرحلة الثانية: بناء التطبيق
FROM node:18-alpine AS builder

WORKDIR /app

# نسخ التبعيات من المرحلة السابقة
COPY --from=deps /app/node_modules ./node_modules

# نسخ ملفات المشروع
COPY . .

# تعيين متغيرات البيئة للبناء
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# بناء التطبيق
RUN npm run build

# ==============================================
# المرحلة الثالثة: تشغيل الإنتاج
FROM node:18-alpine AS runner

# تثبيت الحزم الأساسية للأمان
RUN apk add --no-cache \
    dumb-init \
    curl \
    && addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs

WORKDIR /app

# تعيين متغيرات البيئة
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# نسخ الملفات المطلوبة من مرحلة البناء
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# نسخ ملفات التكوين
COPY --from=builder /app/next.config.js ./
COPY --from=builder /app/package.json ./

# تغيير ملكية الملفات للمستخدم nextjs
RUN chown -R nextjs:nodejs /app

# التبديل للمستخدم غير المميز
USER nextjs

# كشف المنفذ
EXPOSE 3000

# فحص صحة التطبيق
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3000/api/health || exit 1

# تشغيل التطبيق باستخدام dumb-init
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "server.js"]

# ==============================================
# Dockerfile للتطوير (اختياري)
# ==============================================

# للتطوير، استخدم:
# FROM node:18-alpine AS development
# WORKDIR /app
# COPY package*.json ./
# RUN npm install
# COPY . .
# EXPOSE 3000
# CMD ["npm", "run", "dev"]

# ==============================================
# ملاحظات مهمة:
# 1. تأكد من وجود ملف .dockerignore
# 2. استخدم متغيرات البيئة للإعدادات الحساسة
# 3. قم بتشغيل الحاوية بمستخدم غير مميز
# 4. استخدم HTTPS في الإنتاج
# ==============================================