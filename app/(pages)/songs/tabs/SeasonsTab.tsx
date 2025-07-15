"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Crown, Gift, Play, Search, Filter, X } from "lucide-react";
import { SEASONS } from "@/constants/modes";
import { useRouter } from "next/navigation";
import { useState, useMemo, useCallback } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.95,
  },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 25,
    },
  },
};

const hoverVariants = {
  hover: {
    y: -6,
    scale: 1.03,
    transition: {
      type: "spring",
      stiffness: 400,
      damping: 20,
    },
  },
  tap: {
    scale: 0.97,
    transition: {
      type: "spring",
      stiffness: 600,
      damping: 30,
    },
  },
};

export function SeasonsTab() {
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [showFilters, setShowFilters] = useState(false);

  const filteredSeasons = useMemo(() => {
    return SEASONS.filter((season) => {
      const matchesSearch = season.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           season.theme.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = selectedStatus === "all" ||
                           (selectedStatus === "active" && season.isActive) ||
                           (selectedStatus === "completed" && !season.isActive);
      return matchesSearch && matchesStatus;
    });
  }, [SEASONS, searchTerm, selectedStatus]);

  const clearFilters = useCallback(() => {
    setSearchTerm("");
    setSelectedStatus("all");
  }, []);

  const hasActiveFilters = searchTerm || selectedStatus !== "all";

  return (
    <div className="relative h-full flex flex-col">
      <div className="absolute inset-0 bg-slate-900/85 -z-20" />

      <div className="relative z-10 flex flex-col h-full mt-4 sm:mt-6">
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: shouldReduceMotion ? 0.1 : 0.4,
            ease: "easeOut",
          }}
          className="flex-shrink-0 space-y-3 sm:space-y-4 mb-3 sm:mb-4 px-3 sm:px-6"
        >
          <div className="flex flex-col gap-3 sm:gap-4">
            <div className="relative">
              <Search className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4 sm:w-5 sm:h-5" />
              <input
                type="text"
                placeholder="Buscar temporadas, temas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 sm:pl-12 pr-12 sm:pr-16 py-2.5 sm:py-3 bg-slate-800/60 backdrop-blur-xl border border-slate-600/50 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-400/20 transition-all duration-200 text-sm"
              />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className="absolute right-1.5 sm:right-2 top-1/2 transform -translate-y-1/2 h-7 w-7 sm:h-8 sm:w-8 p-0 hover:bg-slate-700/50 rounded-lg transition-colors duration-200"
              >
                <Filter className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400" />
              </Button>
            </div>

            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0, y: -10 }}
                  animate={{ opacity: 1, height: "auto", y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -10 }}
                  transition={{
                    duration: shouldReduceMotion ? 0.1 : 0.25,
                    ease: "easeInOut",
                  }}
                  className="overflow-hidden"
                >
                  <div className="bg-slate-800/40 backdrop-blur-xl rounded-xl p-3 sm:p-4 border border-slate-600/30">
                    <div className="flex flex-col gap-2.5 sm:gap-3">
                      <select
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="w-full px-2.5 sm:px-3 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:border-indigo-400/60 transition-all duration-200 text-sm"
                      >
                        <option value="all" className="bg-slate-800">Todas as Temporadas</option>
                        <option value="active" className="bg-slate-800">Ativas</option>
                        <option value="completed" className="bg-slate-800">Concluídas</option>
                      </select>
                      {hasActiveFilters && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={clearFilters}
                          className="px-2.5 sm:px-3 py-2 border-slate-600/50 hover:bg-slate-700/50 text-slate-300 hover:text-white text-sm transition-colors duration-200"
                        >
                          <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2" />
                          Limpar
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: shouldReduceMotion ? 0 : 0.15 }}
              className="flex items-center justify-between"
            >
              <div className="text-slate-400 text-xs sm:text-sm">
                <span className="font-medium text-white">
                  {filteredSeasons.length}
                </span>{" "}
                temporada
                {filteredSeasons.length !== 1 ? "s" : ""} encontrada
                {filteredSeasons.length !== 1 ? "s" : ""}
              </div>
              {hasActiveFilters && (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <motion.div
                    className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-indigo-400 rounded-full"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                  <span className="text-xs text-indigo-300">
                    Filtros ativos
                  </span>
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>

        <div className="flex-1 overflow-y-auto min-h-0 px-3 sm:px-6">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 pb-10 pt-10"
          >
            {filteredSeasons.map((season) => (
              <motion.div
                key={season.id}
                variants={itemVariants}
                whileHover={shouldReduceMotion ? {} : "hover"}
                whileTap={shouldReduceMotion ? {} : "tap"}
                className="will-change-transform"
              >
                <motion.div variants={hoverVariants}>
                  <Card
                    className={`transition-all duration-300 hover:shadow-lg cursor-pointer group ${
                      season.isActive
                        ? "border-purple-500/50 bg-slate-800/50 hover:border-purple-400/70"
                        : "border-slate-700 bg-slate-800/30 hover:border-slate-600/50"
                    }`}
                    onClick={() => router.push(`/seasons/${season.id}`)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-3 text-base">
                          <Crown
                            className={`h-5 w-5 transition-transform duration-300 ${
                              season.isActive ? "text-yellow-400" : "text-slate-500"
                            }`}
                          />
                          {season.name}
                        </CardTitle>
                        <Badge
                          variant={season.isActive ? "default" : "secondary"}
                          className={`text-xs ${
                            season.isActive
                              ? "bg-green-500/20 text-green-400 border-green-500/30"
                              : "bg-slate-700 text-slate-300"
                          }`}
                        >
                          {season.isActive ? "ATIVA" : "CONCLUÍDA"}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        Tema: {season.theme}
                      </p>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <div>
                        <div className="mb-2 flex justify-between text-xs text-slate-300">
                          <span>Progresso</span>
                          <span className="font-medium">
                            {season.completedSongs}/{season.totalSongs} músicas
                          </span>
                        </div>
                        <Progress
                          value={season.progress}
                          className="h-2 bg-slate-700"
                        />
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs font-medium text-purple-300">
                          Recompensas:
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {season.rewards.map((reward, index) => (
                            <Badge
                              key={index}
                              variant="outline"
                              className="text-xs border-purple-500/30 bg-purple-950/30 text-purple-300"
                            >
                              <Gift className="mr-1 h-3 w-3" />
                              {reward}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <Button
                        className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white transition-all duration-300 disabled:bg-slate-700 text-sm"
                        disabled={!season.isActive}
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/seasons/${season.id}`);
                        }}
                      >
                        <Play className="mr-2 h-4 w-4" />
                        {season.isActive ? "Jogar Temporada" : "Ver Resultados"}
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
