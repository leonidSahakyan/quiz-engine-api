/*
 Navicat Premium Data Transfer

 Source Server         : Localhost
 Source Server Type    : MySQL
 Source Server Version : 100432
 Source Host           : localhost:3306
 Source Schema         : quiz_engine

 Target Server Type    : MySQL
 Target Server Version : 100432
 File Encoding         : 65001

 Date: 26/11/2025 22:33:01
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for attempt_answer
-- ----------------------------
DROP TABLE IF EXISTS `attempt_answer`;
CREATE TABLE `attempt_answer`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `selectedOptionIndex` int NOT NULL,
  `isCorrect` tinyint NOT NULL,
  `attemptId` int NULL DEFAULT NULL,
  `questionId` int NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `FK_0cb353f22181d50e9ec57025139`(`attemptId`) USING BTREE,
  INDEX `FK_c878691d23851c989b40bb79c38`(`questionId`) USING BTREE,
  CONSTRAINT `FK_0cb353f22181d50e9ec57025139` FOREIGN KEY (`attemptId`) REFERENCES `quiz_attempt` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT `FK_c878691d23851c989b40bb79c38` FOREIGN KEY (`questionId`) REFERENCES `question` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of attempt_answer
-- ----------------------------

-- ----------------------------
-- Table structure for migrations
-- ----------------------------
DROP TABLE IF EXISTS `migrations`;
CREATE TABLE `migrations`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `timestamp` bigint NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of migrations
-- ----------------------------
INSERT INTO `migrations` VALUES (1, 1764180995788, 'InitSchema1764180995788');

-- ----------------------------
-- Table structure for question
-- ----------------------------
DROP TABLE IF EXISTS `question`;
CREATE TABLE `question`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `questionText` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `options` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `correctOptionIndex` int NOT NULL,
  `quizId` int NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `FK_4959a4225f25d923111e54c7cd2`(`quizId`) USING BTREE,
  CONSTRAINT `FK_4959a4225f25d923111e54c7cd2` FOREIGN KEY (`quizId`) REFERENCES `quiz` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of question
-- ----------------------------
INSERT INTO `question` VALUES (1, 'What is JS?', 'Language,Database,Game', 0, 1);
INSERT INTO `question` VALUES (2, 'Which symbol starts a comment?', '//,**,%%', 0, 1);
INSERT INTO `question` VALUES (3, 'Capital of France?', 'Berlin,Madrid,Paris,Rome', 2, 2);
INSERT INTO `question` VALUES (4, '2 + 2 = ?', '3,4,5', 1, 2);

-- ----------------------------
-- Table structure for quiz
-- ----------------------------
DROP TABLE IF EXISTS `quiz`;
CREATE TABLE `quiz`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `timeLimitSeconds` int NOT NULL DEFAULT 600,
  `createdAt` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `updatedAt` datetime(6) NOT NULL DEFAULT current_timestamp(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of quiz
-- ----------------------------
INSERT INTO `quiz` VALUES (1, 'JavaScript Basics', 'Simple JS knowledge test', 300, '2025-11-26 22:31:32.263527', '2025-11-26 22:31:32.263527');
INSERT INTO `quiz` VALUES (2, 'General Knowledge', 'Basic general knowledge quiz', 300, '2025-11-26 22:31:32.267121', '2025-11-26 22:31:32.267121');

-- ----------------------------
-- Table structure for quiz_attempt
-- ----------------------------
DROP TABLE IF EXISTS `quiz_attempt`;
CREATE TABLE `quiz_attempt`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `score` int NOT NULL DEFAULT 0,
  `startedAt` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  `finishedAt` datetime(0) NULL DEFAULT NULL,
  `userId` int NULL DEFAULT NULL,
  `quizId` int NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `FK_0f6509709fa182ef1e58df93835`(`userId`) USING BTREE,
  INDEX `FK_6df8c7e41f7c5db85548efdb4fa`(`quizId`) USING BTREE,
  CONSTRAINT `FK_0f6509709fa182ef1e58df93835` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION,
  CONSTRAINT `FK_6df8c7e41f7c5db85548efdb4fa` FOREIGN KEY (`quizId`) REFERENCES `quiz` (`id`) ON DELETE CASCADE ON UPDATE NO ACTION
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of quiz_attempt
-- ----------------------------

-- ----------------------------
-- Table structure for user
-- ----------------------------
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `fullName` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `role` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `passwordHash` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `createdAt` datetime(6) NOT NULL DEFAULT current_timestamp(6),
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `IDX_78a916df40e02a9deb1c4b75ed`(`username`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user
-- ----------------------------
INSERT INTO `user` VALUES (1, 'admin', 'Administrator', 'admin', '$2b$10$rPMJ7itJe103lvtjtz7bieOrP0tXyoJiWrNyK/n4vdYVmvZreasqW', '2025-11-26 22:31:32.235248');
INSERT INTO `user` VALUES (2, 'user', 'John Smith', 'user', '$2b$10$wMtGJQeHm35MZMqiq8Id4.ySayk9XTnN9dpuciTaXefCSGKxO5CU2', '2025-11-26 22:31:32.244846');

SET FOREIGN_KEY_CHECKS = 1;
