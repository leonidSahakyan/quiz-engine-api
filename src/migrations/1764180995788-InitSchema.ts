import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSchema1764180995788 implements MigrationInterface {
    name = 'InitSchema1764180995788'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`attempt_answer\` (\`id\` int NOT NULL AUTO_INCREMENT, \`selectedOptionIndex\` int NOT NULL, \`isCorrect\` tinyint NOT NULL, \`attemptId\` int NULL, \`questionId\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`question\` (\`id\` int NOT NULL AUTO_INCREMENT, \`questionText\` varchar(255) NOT NULL, \`options\` text NOT NULL, \`correctOptionIndex\` int NOT NULL, \`quizId\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`quiz\` (\`id\` int NOT NULL AUTO_INCREMENT, \`title\` varchar(255) NOT NULL, \`description\` varchar(255) NULL, \`timeLimitSeconds\` int NOT NULL DEFAULT '600', \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`quiz_attempt\` (\`id\` int NOT NULL AUTO_INCREMENT, \`score\` int NOT NULL DEFAULT '0', \`startedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`finishedAt\` datetime NULL, \`userId\` int NULL, \`quizId\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`user\` (\`id\` int NOT NULL AUTO_INCREMENT, \`username\` varchar(255) NOT NULL, \`fullName\` varchar(255) NOT NULL, \`role\` varchar(255) NOT NULL, \`passwordHash\` varchar(255) NOT NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_78a916df40e02a9deb1c4b75ed\` (\`username\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`attempt_answer\` ADD CONSTRAINT \`FK_0cb353f22181d50e9ec57025139\` FOREIGN KEY (\`attemptId\`) REFERENCES \`quiz_attempt\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`attempt_answer\` ADD CONSTRAINT \`FK_c878691d23851c989b40bb79c38\` FOREIGN KEY (\`questionId\`) REFERENCES \`question\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`question\` ADD CONSTRAINT \`FK_4959a4225f25d923111e54c7cd2\` FOREIGN KEY (\`quizId\`) REFERENCES \`quiz\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`quiz_attempt\` ADD CONSTRAINT \`FK_0f6509709fa182ef1e58df93835\` FOREIGN KEY (\`userId\`) REFERENCES \`user\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`quiz_attempt\` ADD CONSTRAINT \`FK_6df8c7e41f7c5db85548efdb4fa\` FOREIGN KEY (\`quizId\`) REFERENCES \`quiz\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`quiz_attempt\` DROP FOREIGN KEY \`FK_6df8c7e41f7c5db85548efdb4fa\``);
        await queryRunner.query(`ALTER TABLE \`quiz_attempt\` DROP FOREIGN KEY \`FK_0f6509709fa182ef1e58df93835\``);
        await queryRunner.query(`ALTER TABLE \`question\` DROP FOREIGN KEY \`FK_4959a4225f25d923111e54c7cd2\``);
        await queryRunner.query(`ALTER TABLE \`attempt_answer\` DROP FOREIGN KEY \`FK_c878691d23851c989b40bb79c38\``);
        await queryRunner.query(`ALTER TABLE \`attempt_answer\` DROP FOREIGN KEY \`FK_0cb353f22181d50e9ec57025139\``);
        await queryRunner.query(`DROP INDEX \`IDX_78a916df40e02a9deb1c4b75ed\` ON \`user\``);
        await queryRunner.query(`DROP TABLE \`user\``);
        await queryRunner.query(`DROP TABLE \`quiz_attempt\``);
        await queryRunner.query(`DROP TABLE \`quiz\``);
        await queryRunner.query(`DROP TABLE \`question\``);
        await queryRunner.query(`DROP TABLE \`attempt_answer\``);
    }

}
